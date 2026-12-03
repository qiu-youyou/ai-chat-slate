#!/usr/bin/env bash
set -euo pipefail

die() {
  printf '%s\n' "$*" >&2
  exit 1
}

# The forced SSH command may only deploy a commit.
if [[ ${SSH_ORIGINAL_COMMAND+x} ]]; then
  if [[ $# -ne 0 || ! $SSH_ORIGINAL_COMMAND =~ ^deploy[[:blank:]]([0-9a-f]{40})$ ]]; then
    die 'Expected deploy followed by a full commit SHA.'
  fi
  set -- deploy "${BASH_REMATCH[1]}"
fi

[[ $# -eq 2 && $1 == deploy && $2 =~ ^[0-9a-f]{40}$ ]] ||
  die 'Usage: deploy-docs.sh deploy <commit-sha>'

target=$2

# Reserve stdout for the result consumed by GitHub Actions.
exec 3>&1 1>&2
umask 077
export PATH="$HOME/.orbstack/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
export GIT_TERMINAL_PROMPT=0
app_dir=$(cd -- "$(dirname -- "$0")/.." && pwd)
repo_dir="$app_dir/repo"
lock_dir="$app_dir/deploy.lock"
image_name=ai-chat-slate-docs

mkdir "$lock_dir" || die "Another deployment holds $lock_dir. Remove it to retry."
trap 'rmdir "$lock_dir"' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

docker_host=$(docker context inspect orbstack --format '{{.Endpoints.docker.Host}}')
[[ $docker_host == unix://* ]] || die 'Expected a local OrbStack Docker socket.'
unset DOCKER_CONTEXT DOCKER_AUTH_CONFIG
export DOCKER_HOST="$docker_host"
export DOCKER_CONFIG="$app_dir/docker-config"
[[ -r $DOCKER_CONFIG/config.json ]] || die "Missing $DOCKER_CONFIG/config.json."
docker network inspect home-gateway >/dev/null

compose() {
  local revision=$1
  shift
  DOCS_REVISION="$revision" docker compose --project-name ai-chat-slate \
    --file "$app_dir/releases/$revision/compose.yaml" "$@"
}

verify_revision() {
  local revision=$1
  local served_revision
  served_revision=$(compose "$revision" exec -T docs wget -qO- http://127.0.0.1/__deploy.txt) &&
    [[ $served_revision == "$revision" ]]
}

# Check if already running this revision
if compose "$target" ps --status running docs >/dev/null 2>&1 && verify_revision "$target"; then
  printf '%s is already running and verified.\n' "$target"
  printf 'deployed\n' >&3
  exit 0
fi

# Check main hasn't moved forward
git -C "$repo_dir" fetch --no-tags origin refs/heads/main
main_revision=$(git -C "$repo_dir" rev-parse FETCH_HEAD)
if [[ $target != "$main_revision" ]]; then
  printf 'Skipping %s because main is now %s.\n' "$target" "$main_revision"
  printf 'skipped\n' >&3
  exit 0
fi

# Build image if needed
release_dir="$app_dir/releases/$target"
mkdir -p "$release_dir"
if [[ ! -f $release_dir/compose.yaml ]] ||
  [[ $(docker image inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' \
    "$image_name:$target" 2>/dev/null) != "$target" ]]; then
  git -C "$repo_dir" show "$target:compose.yaml" > "$release_dir/compose.yaml.new"
  git -C "$repo_dir" archive --format=tar.gz "$target" |
    docker build --file Dockerfile --build-arg "DOCS_REVISION=$target" --tag "$image_name:$target" -
  mv -- "$release_dir/compose.yaml.new" "$release_dir/compose.yaml"

  # Check main again after build
  main_revision=$(git -C "$repo_dir" rev-parse FETCH_HEAD)
  if [[ $target != "$main_revision" ]]; then
    printf 'Skipping %s because main is now %s.\n' "$target" "$main_revision"
    printf 'skipped\n' >&3
    exit 0
  fi
fi

# Start and verify
if compose "$target" up --wait --wait-timeout 60 --no-build --pull never docs &&
   verify_revision "$target"; then
  printf 'Verified %s on M1.\n' "$target"
  printf 'deployed\n' >&3
else
  printf 'Verification failed for %s, stopping container.\n' "$target"
  compose "$target" stop docs || true
  exit 1
fi
