import json
import os
from pathlib import Path
import subprocess
import threading
import tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import unittest


CLI = Path(__file__).resolve().parents[1] / 'bin' / 'study'


class CliTests(unittest.TestCase):
    def setUp(self):
        self.requests = []
        self.responses = []
        owner = self

        class Handler(BaseHTTPRequestHandler):
            def handle_request(self):
                length = int(self.headers.get('Content-Length', '0'))
                payload = json.loads(self.rfile.read(length)) if length else None
                owner.requests.append((self.command, self.path, payload, self.headers.get('Authorization')))
                status, response = owner.responses.pop(0)
                self.send_response(status)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps(response).encode())

            do_GET = handle_request
            do_POST = handle_request
            do_PATCH = handle_request

            def log_message(self, *_args):
                pass

        self.server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()

    def run_cli(self, *args):
        env = {**os.environ, 'STUDY_URL': f'http://127.0.0.1:{self.server.server_port}', 'STUDY_API_TOKEN': 'cli-test-token'}
        return subprocess.run([str(CLI), *args], env=env, capture_output=True, text=True, timeout=5)

    def test_list_outputs_json_and_authenticates(self):
        self.responses = [(200, {'themes': [{'slug': 'rust', 'title': 'Rust'}]})]
        result = self.run_cli('list', '--json')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(json.loads(result.stdout)['themes'][0]['slug'], 'rust')
        self.assertEqual(self.requests[0], ('GET', '/api/themes', None, 'Bearer cli-test-token'))

    def test_log_sends_only_changes_and_the_base_record(self):
        self.responses = [(200, {'theme': {'latest_entry': {'id': 42, 'version': 3}}}), (201, {'entry': {'id': 43}})]
        result = self.run_cli('log', 'rust', '--progress', 'p.82まで', '--json')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(self.requests[1][2], {'progress': 'p.82まで', 'base_entry_id': 42, 'base_version': 3})

    def test_edit_keeps_explicit_version_and_can_clear_optional_fields(self):
        self.responses = [(200, {'entry': {'id': 42, 'version': 3}}), (200, {'entry': {'id': 42, 'version': 4}})]
        result = self.run_cli('edit', '42', '--questions', '', '--if-version', '3', '--json')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(self.requests[1][2], {'questions': '', 'version': 3})

    def test_api_errors_are_nonzero_and_not_printed_as_success_json(self):
        self.responses = [(404, {'message': 'テーマがありません'})]
        result = self.run_cli('resume', 'missing', '--json')
        self.assertEqual(result.returncode, 1)
        self.assertEqual(result.stdout, '')
        self.assertIn('HTTP 404', result.stderr)

    def test_conflicts_tell_the_agent_to_read_again(self):
        self.responses = [(200, {'entry': {'id': 42, 'version': 3}}), (409, {'message': '更新されています'})]
        result = self.run_cli('edit', '42', '--progress', '変更', '--if-version', '2')
        self.assertEqual(result.returncode, 1)
        self.assertIn('show-entry', result.stderr)

    def test_new_theme_uses_the_requested_slug_and_kind(self):
        self.responses = [(201, {'theme': {'slug': 'go-practice', 'title': 'Go演習'}})]
        result = self.run_cli('new', 'go-practice', '--title', 'Go演習', '--kind', 'practice', '--json')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(self.requests[0][2]['slug'], 'go-practice')
        self.assertEqual(self.requests[0][2]['kind'], 'practice')

    def test_empty_log_fails_before_requesting_the_api(self):
        result = self.run_cli('log', 'rust', '--json')
        self.assertEqual(result.returncode, 1)
        self.assertEqual(self.requests, [])

    def test_goal_file_preserves_markdown_and_resume_prints_it(self):
        goal = '## 完成条件\n- [ ] CLIで再開できる\n'
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'goal.md'
            path.write_text(goal, encoding='utf-8')
            self.responses = [(201, {'theme': {'slug': 'study', 'title': '学習アプリ', 'goal': goal}})]
            result = self.run_cli('new', 'study', '--title', '学習アプリ', '--goal-file', str(path), '--json')
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(self.requests[0][2]['goal'], goal)
        self.responses = [(200, {'theme': {'slug': 'study', 'title': '学習アプリ', 'goal': goal, 'latest_entry': None}})]
        result = self.run_cli('resume', 'study')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn(goal, result.stdout)

    def test_theme_edit_omits_goal_unless_explicitly_set_or_cleared(self):
        theme = {'slug': 'study', 'title': '学習アプリ', 'kind': 'project', 'goal': '## 元のゴール'}
        self.responses = [(200, {'theme': theme}), (200, {'theme': theme})]
        result = self.run_cli('theme-edit', 'study', '--title', '改名', '--json')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertNotIn('goal', self.requests[1][2])
        self.responses = [(200, {'theme': theme}), (200, {'theme': {**theme, 'goal': None}})]
        result = self.run_cli('theme-edit', 'study', '--goal', '', '--json')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(self.requests[3][2]['goal'], '')


if __name__ == '__main__':
    unittest.main()
