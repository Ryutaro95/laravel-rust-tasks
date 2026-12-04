import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let server;
let Markdown;
let ThemeGoal;

before(async () => {
    server = await createServer({
        configFile: false,
        server: { middlewareMode: true },
        appType: 'custom',
    });
    Markdown = (await server.ssrLoadModule('/resources/js/components/Markdown.tsx')).default;
    ThemeGoal = (await server.ssrLoadModule('/resources/js/components/ThemeGoal.tsx')).default;
});

after(async () => {
    await server?.close();
});

void test('the optional goal section stays visible before a goal has been entered', () => {
    const html = renderToStaticMarkup(createElement(ThemeGoal, { goal: null, onEdit: () => {} }));
    assert.match(html, /学習のゴール/);
    assert.match(html, /任意/);
    assert.match(html, /ゴールを追加/);
    assert.match(html, /ゴールはまだ設定されていません/);
});

void test('a saved goal is displayed with its editing action', () => {
    const html = renderToStaticMarkup(
        createElement(ThemeGoal, { goal: '## 完成条件\n- [ ] 再開できる', onEdit: () => {} }),
    );
    assert.match(html, /<h2>完成条件<\/h2>/);
    assert.match(html, /ゴールを編集/);
    assert.doesNotMatch(html, /ゴールはまだ設定されていません/);
});

void test('goals display headings, task lists, emphasis, and code as formatted text', () => {
    const html = renderToStaticMarkup(
        createElement(Markdown, null, '## 完成条件\n\n- [x] **テーマ**を登録\n- [ ] `study resume` を使う'),
    );
    assert.match(html, /<h2>完成条件<\/h2>/);
    assert.match(html, /<strong>テーマ<\/strong>/);
    assert.match(html, /<code>study resume<\/code>/);
    assert.match(html, /type="checkbox"/);
    assert.match(html, /checked=""/);
});

void test('goals cannot render raw HTML or executable links', () => {
    const html = renderToStaticMarkup(
        createElement(
            Markdown,
            null,
            '<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n[リンク](javascript:alert%281%29)',
        ),
    );
    assert.doesNotMatch(html, /<script|<img|onerror=|href="javascript:/i);
});

void test('Markdown images display their description without loading an external image', () => {
    const html = renderToStaticMarkup(createElement(Markdown, null, '![構成図](https://example.com/tracking.png)'));
    assert.match(html, /構成図/);
    assert.doesNotMatch(html, /<img|tracking\.png/);
});
