import base64
import json
import os
from pathlib import Path
import secrets
import socket
import subprocess
import tempfile
import time
import unittest
from urllib.error import URLError
from urllib.request import urlopen


ROOT = Path(__file__).resolve().parents[1]


@unittest.skipUnless(os.environ.get('STUDY_INTEGRATION_BINARY'), 'Set STUDY_INTEGRATION_BINARY to test the real application')
class CliIntegrationTests(unittest.TestCase):
    def test_learning_history_survives_corrections_and_server_restart(self):
        binary = str(Path(os.environ['STUDY_INTEGRATION_BINARY']).resolve())
        with tempfile.TemporaryDirectory(prefix='study-integration-') as directory:
            with socket.socket() as listener:
                listener.bind(('127.0.0.1', 0))
                port = listener.getsockname()[1]
            url = f'http://127.0.0.1:{port}'
            env = {**os.environ,
                   'SERVER_HOST': '127.0.0.1', 'SERVER_PORT': str(port), 'APP_URL': url,
                   'APP_ENV': 'local', 'APP_DEBUG': 'false',
                   'APP_KEY': 'base64:' + base64.b64encode(secrets.token_bytes(32)).decode(),
                   'DATABASE_URL': f'sqlite://{directory}/journal.sqlite?mode=rwc', 'DB_CONNECTION': 'sqlite',
                   'SESSION_DRIVER': 'memory', 'CACHE_STORE': 'memory', 'QUEUE_CONNECTION': 'sync',
                   'OTEL_SDK_DISABLED': 'true', 'STUDY_URL': url, 'STUDY_API_TOKEN': 'integration-token'}
            subprocess.run([binary, 'migrate'], cwd=ROOT, env=env, check=True, capture_output=True, timeout=15)

            def command(*args, success=True):
                result = subprocess.run([str(ROOT / 'bin/study'), *args, '--json'], env=env,
                                        capture_output=True, text=True, timeout=10)
                if success:
                    self.assertEqual(result.returncode, 0, result.stderr)
                    return json.loads(result.stdout)
                self.assertEqual(result.returncode, 1)
                return result.stderr

            def start():
                process = subprocess.Popen([binary], cwd=ROOT, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                for _ in range(100):
                    if process.poll() is not None:
                        self.fail('Integration server exited during startup')
                    try:
                        with urlopen(url + '/up', timeout=0.2):
                            return process
                    except (URLError, TimeoutError):
                        time.sleep(0.05)
                process.terminate()
                process.wait(timeout=5)
                self.fail('Integration server did not become ready')

            process = start()
            try:
                goal = '## 目標\n- [ ] サンプルを説明できる'
                command('new', 'rust-book', '--title', 'Rustの本', '--kind', 'book', '--goal', goal)
                command('theme-edit', 'rust-book', '--title', 'Rustを学ぶ')
                first = command('log', 'rust-book', '--progress', 'p.20まで', '--next', 'サンプルを実行する', '--questions', '所有権が曖昧')['entry']
                second = command('log', 'rust-book', '--progress', 'p.30まで')['entry']
                self.assertEqual(second['questions'], '所有権が曖昧')
                self.assertEqual(second['next_action'], first['next_action'])
                corrected = command('edit', str(second['id']), '--progress', 'p.28までに訂正', '--questions', '', '--if-version', '1')['entry']
                self.assertEqual(corrected['version'], 2)
                self.assertIsNone(corrected['questions'])
                record = command('show-entry', str(second['id']))['entry']
                self.assertEqual(record['revisions'][0]['progress'], 'p.30まで')
                self.assertIn('HTTP 409', command('edit', str(second['id']), '--progress', '上書き', '--if-version', '1', success=False))
                process.terminate()
                process.wait(timeout=5)
                process = start()
                resumed = command('resume', 'rust-book')
                self.assertEqual(resumed['theme']['goal'], goal)
                self.assertEqual(resumed['theme']['latest_entry']['progress'], 'p.28までに訂正')
                self.assertEqual(resumed['entries']['total'], 2)
                self.assertEqual(command('list')['themes'][0]['slug'], 'rust-book')
                command('theme-edit', 'rust-book', '--goal', '')
                self.assertIsNone(command('resume', 'rust-book')['theme']['goal'])
            finally:
                process.terminate()
                process.wait(timeout=5)
