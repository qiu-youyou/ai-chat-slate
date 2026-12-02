import base64
import hashlib
import hmac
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
            print(live.read_text())
        elif "stop" in args:
            live.write_text("")
elif command == "curl":
    if args[-1].endswith("/__deploy.txt"):
        print(live.read_text())
    elif os.environ.get("FAIL_PROBE") == live.read_text() and args[-1].endswith("/demo/playground"):
        print("503")
        sys.exit(22)
    else:
        print("200")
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
        (self.app / "public-url").write_text("https://docs.example.test\n")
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

    def test_successful_deployments_can_be_rolled_back(self):
        for sha in (FIRST, SECOND):
            result = self.deploy(sha)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(result.stdout, "deployed\n")
        result = self.run_command("rollback")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual((self.app / "live").read_text(), FIRST)
        self.assertEqual((self.app / "deployed").read_text().split(), [FIRST, SECOND])

    def test_failed_public_verification_keeps_previous_release(self):
        baseline = self.deploy(FIRST)
        self.assertEqual(baseline.returncode, 0, baseline.stderr)
        result = self.deploy(SECOND, FAIL_PROBE=SECOND)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(f"Restored {FIRST}", result.stderr)
        self.assertEqual((self.app / "live").read_text(), FIRST)
        self.assertEqual((self.app / "deployed").read_text().split(), [FIRST])
        self.assertFalse((self.app / "deploy.pending").exists())

    def test_failed_first_release_stops_the_container(self):
        result = self.deploy(FIRST, FAIL_PROBE=FIRST)
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual((self.app / "live").read_text(), "")
        self.assertFalse((self.app / "deployed").exists())
        self.assertFalse((self.app / "deploy.pending").exists())

    def test_main_advancing_during_build_skips_switch(self):
        result = self.deploy(FIRST, ADVANCE_MAIN=THIRD)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout, "skipped\n")
        self.assertFalse((self.app / "live").exists())

    def test_interrupted_release_restores_the_last_verified_version(self):
        baseline = self.deploy(FIRST)
        self.assertEqual(baseline.returncode, 0, baseline.stderr)
        (self.app / "deploy.pending").write_text(SECOND + "\n")
        (self.app / "live").write_text(SECOND)
        result = self.run_command(SSH_ORIGINAL_COMMAND=f"deploy {FIRST}")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("Recovering an interrupted deployment", result.stderr)
        self.assertEqual((self.app / "live").read_text(), FIRST)
        self.assertFalse((self.app / "deploy.pending").exists())

    def test_forced_ssh_command_cannot_request_rollback(self):
        result = self.run_command(SSH_ORIGINAL_COMMAND="rollback")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Expected deploy followed by a full commit SHA", result.stderr)


class FeishuTest(unittest.TestCase):
    def test_feishu_cards_keep_the_template_and_signing(self):
        workflow = (ROOT / ".github" / "workflows" / "ci.yml").read_text()
        source = workflow.split("          python3 - <<'PY'\n", 1)[1].split(
            "\n          PY", 1
        )[0]
        source = "\n".join(line[10:] for line in source.splitlines())
        env = {
            "FEISHU_WEBHOOK": "https://feishu.example.test/hook",
            "GITHUB_REF_NAME": "main",
            "GITHUB_ACTOR": "maintainer",
            "PUBLIC_URL": "https://docs.example.test",
            "COMMIT_MESSAGE": "部署文档站",
            "START_TIME": "0",
            "END_TIME": "65",
        }
        for status, color, title, secret in (
            ("success", "green", "✅ ai-chat-slate 部署成功通知", "mock-secret"),
            ("failure", "red", "❌ ai-chat-slate 部署失败通知", ""),
        ):
            with self.subTest(status=status):
                with (
                    patch.dict(os.environ, env | {"DEPLOY_STATUS": status, "FEISHU_SECRET": secret}),
                    patch("time.time", return_value=65),
                    patch("urllib.request.urlopen", return_value=io.BytesIO(b'{"code": 0}')) as send,
                    patch("sys.stdout", new_callable=io.StringIO),
                ):
                    exec(compile(source, "<notify-feishu>", "exec"), {})
                request = send.call_args.args[0]
                payload = json.loads(request.data)
                self.assertEqual(request.method, "POST")
                self.assertEqual(payload["msg_type"], "interactive")
                card = payload["card"]
                self.assertEqual(card["config"], {"wide_screen_mode": False})
                self.assertEqual(card["header"]["template"], color)
                self.assertEqual(card["header"]["title"], {"tag": "plain_text", "content": title})
                self.assertEqual(
                    card["elements"],
                    [{
                        "tag": "div",
                        "text": {
                            "tag": "lark_md",
                            "content": "\n".join([
                                "**执行分支：** main",
                                "**执行环境：** 日常环境",
                                "**执行时间：** 1970-01-01 08:00:00",
                                "**执行备注：** 部署文档站",
                                "**执行人员：** maintainer",
                                "**运行耗时：** 1分5秒",
                                "**访问地址：** [点击访问](https://docs.example.test)",
                            ]),
                        },
                    }],
                )
                if secret:
                    digest = hmac.digest(f"65\n{secret}".encode(), b"", hashlib.sha256)
                    self.assertEqual(payload["timestamp"], "65")
                    self.assertEqual(payload["sign"], base64.b64encode(digest).decode())
                else:
                    self.assertNotIn("timestamp", payload)
                    self.assertNotIn("sign", payload)
