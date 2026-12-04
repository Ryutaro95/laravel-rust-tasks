import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let server;
let Markdown;

before(async () => {
    server = await createServer({
        configFile: false,
        server: { middlewareMode: true },
        appType: 'custom',
    });
    Markdown = (await server.ssrLoadModule('/resources/js/components/Markdown.tsx')).default;
});

after(async () => {
    await server?.close();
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
