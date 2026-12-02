#!/usr/bin/env bash
set -euo pipefail

die() {
  printf '%s\n' "$*" >&2
  exit 1
}

# The forced SSH command may only deploy a commit. Rollback requires a host login.
if [[ ${SSH_ORIGINAL_COMMAND+x} ]]; then
  if [[ $# -ne 0 || ! $SSH_ORIGINAL_COMMAND =~ ^deploy[[:blank:]]([0-9a-f]{40})$ ]]; then
    die 'Expected deploy followed by a full commit SHA.'
  fi
  set -- deploy "${BASH_REMATCH[1]}"
fi

mode=${1:-}
case "$mode" in
  deploy)
    [[ $# -eq 2 && $2 =~ ^[0-9a-f]{40}$ ]] || die 'Usage: deploy-docs.sh deploy <commit-sha>'
    target=$2
    ;;
  rollback)
    [[ $# -eq 1 ]] || die 'Usage: deploy-docs.sh rollback'
    ;;
  *) die 'Usage: deploy-docs.sh deploy <commit-sha> | rollback' ;;
esac

# Reserve stdout for the result consumed by GitHub Actions.
exec 3>&1 1>&2
umask 077
export PATH="$HOME/.orbstack/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
export GIT_TERMINAL_PROMPT=0
app_dir=$(cd -- "$(dirname -- "$0")/.." && pwd)
repo_dir="$app_dir/repo"
lock_dir="$app_dir/deploy.lock"
state_file="$app_dir/deployed"
pending_file="$app_dir/deploy.pending"
image_name=ai-chat-slate-docs

mkdir "$lock_dir" || die "Another deployment holds $lock_dir. See the recovery instructions."
trap 'rmdir "$lock_dir"' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

public_url=$(cat "$app_dir/public-url")
[[ $public_url =~ ^https://[a-zA-Z0-9.\-]+$ ]] || die 'Set public-url to an HTTPS origin without a path.'

docker_host=$(docker context inspect orbstack --format '{{.Endpoints.docker.Host}}')
[[ $docker_host == unix://* ]] || die 'Expected a local OrbStack Docker socket.'
unset DOCKER_CONTEXT DOCKER_AUTH_CONFIG
export DOCKER_HOST="$docker_host"
export DOCKER_CONFIG="$app_dir/docker-config"
[[ -r $DOCKER_CONFIG/config.json ]] || die "Missing $DOCKER_CONFIG/config.json."
docker network inspect home-gateway >/dev/null

current=
previous=
if [[ -f $state_file ]]; then
  read -r current previous < "$state_file"
  [[ $current =~ ^[0-9a-f]{40}$ && ( -z $previous || $previous =~ ^[0-9a-f]{40}$ ) ]] ||
    die "Invalid release state in $state_file."
fi

compose() {
  local revision=$1
  shift
  DOCS_REVISION="$revision" docker compose --project-name ai-chat-slate \
    --file "$app_dir/releases/$revision/compose.yaml" "$@"
}

activate() {
  local revision=$1
  local served_revision
  compose "$revision" up --wait --wait-timeout 60 --no-build --pull never docs &&
    served_revision=$(compose "$revision" exec -T docs wget -qO- http://127.0.0.1/__deploy.txt) &&
    [[ $served_revision == "$revision" ]]
}

restore() {
  local failed_revision=$1
  if [[ -n $current ]]; then
    activate "$current" || die "Could not restore $current. Pending state kept for recovery."
    printf 'Restored %s on M1.\n' "$current"
  else
    compose "$failed_revision" stop docs || die 'Could not stop the initial release.'
    printf 'Stopped the unverified initial release.\n'
  fi
  rm -- "$pending_file"
}

public_smoke() {
  local revision=$1 path attempt served_revision
  for attempt in 1 2 3 4 5; do
    if served_revision=$(curl --fail --silent --show-error --max-time 8 "$public_url/__deploy.txt") &&
      [[ $served_revision == "$revision" ]]; then
      for path in / /guide/getting-started /demo/playground; do
        [[ $(curl --fail --silent --show-error --max-time 8 \
          --output /dev/null --write-out '%{http_code}' "$public_url$path") == 200 ]] || return 1
      done
      return 0
    fi
    if [[ $attempt -lt 5 ]]; then
      sleep 3
    fi
  done
  return 1
}

require_main_head() {
  local main_revision
  git -C "$repo_dir" fetch --no-tags origin refs/heads/main
  main_revision=$(git -C "$repo_dir" rev-parse FETCH_HEAD)
  if [[ $target != "$main_revision" ]]; then
    printf 'Skipping %s because main is now %s.\n' "$target" "$main_revision"
    printf 'skipped\n' >&3
    exit 0
  fi
}

if [[ -f $pending_file ]]; then
  read -r pending < "$pending_file"
  [[ $pending =~ ^[0-9a-f]{40}$ ]] || die "Invalid pending release in $pending_file."
  if [[ $pending == "$current" ]]; then
    rm -- "$pending_file"
  else
    printf 'Recovering an interrupted deployment of %s.\n' "$pending"
    restore "$pending"
  fi
fi

if [[ $mode == deploy ]]; then
  require_main_head

  if [[ $target != "$current" ]]; then
    release_dir="$app_dir/releases/$target"
    mkdir -p "$release_dir"
    if [[ ! -f $release_dir/compose.yaml ]] ||
      [[ $(docker image inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' \
        "$image_name:$target" 2>/dev/null) != "$target" ]]; then
      git -C "$repo_dir" show "$target:compose.yaml" > "$release_dir/compose.yaml.new"
      git -C "$repo_dir" archive --format=tar.gz "$target" |
        docker build --file Dockerfile --build-arg "DOCS_REVISION=$target" --tag "$image_name:$target" -
      mv -- "$release_dir/compose.yaml.new" "$release_dir/compose.yaml"
    fi

    require_main_head
  fi
else
  [[ -n $previous ]] || die 'There is no previous verified release.'
  target=$previous
fi

if [[ $target == "$current" ]]; then
  public_smoke "$current" || die "Public verification failed for $current."
else
  printf '%s\n' "$target" > "$pending_file.new"
  mv -- "$pending_file.new" "$pending_file"
  if activate "$target" && public_smoke "$target"; then
    printf '%s %s\n' "$target" "$current" > "$state_file.new"
    mv -- "$state_file.new" "$state_file"
    rm -- "$pending_file"
  else
    printf 'Verification failed for %s.\n' "$target"
    restore "$target"
    exit 1
  fi
fi

printf 'Verified %s at %s.\n' "$target" "$public_url"
printf 'deployed\n' >&3
