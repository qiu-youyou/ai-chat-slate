import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[1]
FIRST = "a" * 40
SECOND = "b" * 40
THIRD = "c" * 40

# Replace the network and Docker operations while exercising Bash release state.
FAKE_COMMAND = """
import os
from pathlib import Path
import sys

command = Path(sys.argv[0]).name
args = sys.argv[1:]
root = Path(os.environ["MOCK_APP_DIR"])
live = root / "live"
if command == "git":
    if "rev-parse" in args:
        print((root / "main").read_text().strip())
    elif "show" in args:
        print("services: {}")
    elif "archive" in args:
        print("source tar")
elif command == "docker":
    if args[0] == "context":
        print("unix:///fake-orbstack.sock")
    elif args[0] == "image":
        sys.exit(1)
    elif args[0] == "build":
        sys.stdin.read()
        if os.environ.get("ADVANCE_MAIN"):
            (root / "main").write_text(os.environ["ADVANCE_MAIN"])
    elif args[0] == "compose":
        if "up" in args:
            live.write_text(os.environ["DOCS_REVISION"])
        elif "exec" in args:
            revision = live.read_text()
            print("unexpected revision" if revision == os.environ.get("FAIL_PROBE") else revision)
        elif "ps" in args:
            # Return success if live file exists and matches DOCS_REVISION
            if live.exists() and live.read_text() == os.environ.get("DOCS_REVISION", ""):
                sys.exit(0)
            else:
                sys.exit(1)
        elif "stop" in args:
            live.write_text("")
elif command == "curl":
    sys.exit("Deployment should not check public URLs")
"""


class DeploymentTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.app = Path(temp.name)
        bin_dir = self.app / "bin"
        bin_dir.mkdir()
        self.script = bin_dir / "deploy-docs.sh"
        shutil.copyfile(ROOT / "deploy" / "deploy-docs.sh", self.script)
        (self.app / "docker-config").mkdir()
        (self.app / "docker-config" / "config.json").write_text("{}")
        fake = bin_dir / "fake"
        fake.write_text(f"#!{sys.executable}\n" + FAKE_COMMAND)
        fake.chmod(0o755)
        for command in ("git", "docker", "curl"):
            (bin_dir / command).symlink_to(fake)
        (self.app / ".orbstack").mkdir()
        (self.app / ".orbstack" / "bin").symlink_to(bin_dir)
        self.env = os.environ | {
            "HOME": str(self.app),
            "PATH": f"{bin_dir}:{os.environ['PATH']}",
            "MOCK_APP_DIR": str(self.app),
        }

    def deploy(self, sha, **overrides):
        (self.app / "main").write_text(sha)
        return self.run_command("deploy", sha, **overrides)

    def run_command(self, *args, **overrides):
        return subprocess.run(
            ["/bin/bash", str(self.script), *args],
            env=self.env | overrides,
            capture_output=True,
            text=True,
            timeout=15,
        )

    def test_successful_deployment(self):
        result = self.deploy(FIRST)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout, "deployed\n")
        self.assertEqual((self.app / "live").read_text(), FIRST)

    def test_idempotent_deployment(self):
        first_deploy = self.deploy(FIRST)
        self.assertEqual(first_deploy.returncode, 0)
        second_deploy = self.deploy(FIRST)
        self.assertEqual(second_deploy.returncode, 0, second_deploy.stderr)
        self.assertIn("already running", second_deploy.stderr)

    def test_verification_failure_stops_container(self):
        result = self.deploy(FIRST, FAIL_PROBE=FIRST)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Verification failed", result.stderr)
        self.assertEqual((self.app / "live").read_text(), "")

    def test_main_advancing_during_build_skips_deployment(self):
        result = self.deploy(FIRST, ADVANCE_MAIN=SECOND)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout, "skipped\n")
        self.assertIn(f"main is now {SECOND}", result.stderr)

    def test_forced_ssh_command_format(self):
        (self.app / "main").write_text(FIRST)
        result = self.run_command(SSH_ORIGINAL_COMMAND=f"deploy {FIRST}")
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_forced_ssh_command_rejects_invalid_input(self):
        result = self.run_command(SSH_ORIGINAL_COMMAND="invalid command")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Expected deploy followed by a full commit SHA", result.stderr)


class FeishuTest(unittest.TestCase):
    def test_feishu_notification_format(self):
        workflow = (ROOT / ".github" / "workflows" / "ci.yml").read_text()
        source = workflow.split("          python3 - <<'PY'\n", 1)[1].split(
            "\n          PY", 1
        )[0]
        source = "\n".join(line[10:] for line in source.splitlines())
        env = {
            "FEISHU_WEBHOOK": "https://feishu.example.test/hook",
            "FEISHU_SECRET": "test-secret",
            "GITHUB_REF_NAME": "main",
            "GITHUB_ACTOR": "developer",
            "PUBLIC_URL": "https://docs.example.test",
            "COMMIT_MESSAGE": "更新文档",
            "START_TIME": "0",
            "END_TIME": "125",
            "DEPLOY_STATUS": "success",
        }
        with (
            patch.dict(os.environ, env),
            patch("time.time", return_value=125),
            patch("urllib.request.urlopen", return_value=io.BytesIO(b'{"code": 0}')) as send,
            patch("sys.stdout", new_callable=io.StringIO),
        ):
            exec(compile(source, "<notify-feishu>", "exec"), {})
        request = send.call_args.args[0]
        payload = json.loads(request.data)
        self.assertEqual(payload["msg_type"], "interactive")
        self.assertEqual(payload["card"]["header"]["template"], "green")
        self.assertIn("✅ ai-chat-slate 部署成功通知", payload["card"]["header"]["title"]["content"])
