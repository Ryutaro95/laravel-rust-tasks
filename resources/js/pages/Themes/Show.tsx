import { Link } from '@inertiajs/react';
import { useState } from 'react';
import EntryForm from '../../components/EntryForm';
import EntrySnapshot from '../../components/EntrySnapshot';
import StudyLayout from '../../components/StudyLayout';
import ThemeForm from '../../components/ThemeForm';
import Markdown from '../../components/Markdown';
import { formatDate, kinds, safeLink, type Entry, type Theme } from '../../types/study';

interface Props {
    theme: Theme;
    entries: {
        data: Entry[];
        total: number;
        current_page: number;
        last_page: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
}

export default function Show({ theme, entries }: Props) {
    const [editingTheme, setEditingTheme] = useState(false);
    const [saved, setSaved] = useState(false);
    const latest = theme.latest_entry;
    return (
        <StudyLayout>
            <Link href="/" className="mb-7 inline-block text-sm text-[#6b8072] hover:underline">
                ← 学習テーマに戻る
            </Link>
            <div className="mb-10 flex flex-wrap items-start justify-between gap-5">
                <div>
                    <span className="text-xs font-semibold text-[#6b8072]">{kinds[theme.kind] ?? theme.kind}</span>
                    <h1 className="mt-3 text-3xl font-bold leading-snug">{theme.title}</h1>
                    {theme.purpose && (
                        <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#76847c]">{theme.purpose}</p>
                    )}
                    {theme.source_location && (
                        <p className="mt-3 break-all text-sm text-[#55705b]">
                            {safeLink(theme.source_location) ? (
                                <a
                                    href={safeLink(theme.source_location)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="underline underline-offset-4"
                                >
                                    {theme.source_location} ↗
                                </a>
                            ) : (
                                theme.source_location
                            )}
                        </p>
                    )}
                </div>
                <button
                    type="button"
                    onClick={() => setEditingTheme(!editingTheme)}
                    className="button-secondary"
                    aria-expanded={editingTheme}
                >
                    テーマを編集
                </button>
            </div>
            {editingTheme && (
                <section className="panel mb-8 max-w-2xl">
                    <h2 className="mb-5 text-lg font-semibold">テーマの設定</h2>
                    <ThemeForm theme={theme} onSaved={() => setEditingTheme(false)} />
                </section>
            )}
            {theme.goal && (
                <section className="panel mb-8" aria-label="学習のゴール">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-lg font-bold">学習のゴール</h2>
                        <button type="button" className="button-secondary" onClick={() => setEditingTheme(true)}>
                            ゴールを編集
                        </button>
                    </div>
                    <Markdown>{theme.goal}</Markdown>
                </section>
            )}
            <div className="grid items-start gap-8 lg:grid-cols-[1fr_1fr]">
                <section className="panel">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-lg font-bold">ここから再開</h2>
                        <span className="text-xs text-[#76847c]">
                            {latest ? formatDate(latest.created_at) : '記録を待っています'}
                        </span>
                    </div>
                    {latest ? (
                        <>
                            <div className="mb-7 rounded-xl border border-[#cadcc3] bg-[#edf4e7] p-5">
                                <p className="mb-3 text-xs font-bold tracking-wider text-[#55705b]">NEXT STEP</p>
                                <p className="whitespace-pre-wrap text-lg font-semibold leading-8">
                                    {latest.next_action}
                                </p>
                            </div>
                            <EntrySnapshot entry={latest} />
                            <a href="#new-entry" className="button-secondary mt-7 inline-flex">
                                学習を進めたら記録する ↓
                            </a>
                        </>
                    ) : (
                        <div className="rounded-xl bg-[#f4f5ee] px-5 py-10 text-sm leading-7 text-[#76847c]">
                            まだ学習記録がありません。
                            <br />
                            今の到達点と、次にすることを残すところから始めましょう。
                        </div>
                    )}
                </section>
                <section id="new-entry" className="panel scroll-mt-6">
                    <h2 className="mb-2 text-lg font-bold">次回の自分へ、引き継ぐ</h2>
                    <p className="mb-6 text-xs leading-6 text-[#76847c]">
                        {latest
                            ? '前回の内容を引き継いでいます。変わったところを書き換えて、新しい記録として保存できます。'
                            : '到達点と次にすることの、2つを残しましょう。'}
                    </p>
                    {saved && (
                        <p role="status" className="mb-5 rounded-xl bg-[#edf4e7] p-3 text-sm text-[#245e4e]">
                            学習記録を保存しました。
                        </p>
                    )}
                    <EntryForm
                        key={`${latest?.id ?? 0}-${latest?.version ?? 0}`}
                        theme={theme}
                        previous={latest}
                        onSaved={() => setSaved(true)}
                    />
                </section>
            </div>
            <section className="mt-12">
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-lg font-bold">
                        学習のあしあと{' '}
                        <span className="ml-2 text-sm font-normal text-[#76847c]">{entries.total}件</span>
                    </h2>
                </div>
                {entries.data.length === 0 ? (
                    <p className="text-sm text-[#76847c]">記録を保存すると、ここに履歴が積み重なります。</p>
                ) : (
                    <div className="grid gap-4">
                        {entries.data.map((entry) => (
                            <HistoryEntry key={`${entry.id}-${entry.version}`} entry={entry} theme={theme} />
                        ))}
                    </div>
                )}
                <nav
                    aria-label="履歴のページ"
                    className="mt-6 flex items-center justify-between text-sm text-[#55705b]"
                >
                    {entries.prev_page_url ? (
                        <Link href={entries.prev_page_url} preserveScroll>
                            ← 新しい記録
                        </Link>
                    ) : (
                        <span />
                    )}
                    {entries.last_page > 1 && (
                        <span>
                            {entries.current_page} / {entries.last_page}
                        </span>
                    )}
                    {entries.next_page_url ? (
                        <Link href={entries.next_page_url} preserveScroll>
                            以前の記録 →
                        </Link>
                    ) : (
                        <span />
                    )}
                </nav>
            </section>
        </StudyLayout>
    );
}

function HistoryEntry({ entry, theme }: { entry: Entry; theme: Theme }) {
    const [editing, setEditing] = useState(false);
    return (
        <details className="panel">
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="mb-2 text-xs text-[#76847c]">
                        {formatDate(entry.created_at)}
                        {entry.version > 1 ? ` · 訂正 ${entry.version - 1}回` : ''}
                    </p>
                    <p className="line-clamp-1 text-sm font-medium">{entry.progress}</p>
                </div>
                <span className="text-xs text-[#55705b]">記録を開く ＋</span>
            </summary>
            <div className="mt-6 border-t border-[#e4e8e0] pt-6">
                <EntrySnapshot entry={entry} />
                <p className="mt-5 text-xs font-semibold text-[#76847c]">次にすること</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7">{entry.next_action}</p>
                <button
                    type="button"
                    className="button-secondary mt-5"
                    onClick={() => setEditing(!editing)}
                    aria-expanded={editing}
                >
                    {editing ? '訂正を閉じる' : 'この記録を訂正'}
                </button>
                {editing && (
                    <div className="mt-5">
                        <p className="mb-4 text-xs text-[#76847c]">訂正前の内容も履歴に残ります。</p>
                        <EntryForm theme={theme} previous={entry} editing onSaved={() => setEditing(false)} />
                    </div>
                )}
                {entry.revisions?.map((revision) => (
                    <details key={revision.id} className="mt-5 rounded-xl bg-[#f4f5ee] p-4">
                        <summary className="cursor-pointer text-xs text-[#76847c]">
                            訂正前の内容（版 {revision.version}） · {formatDate(revision.created_at)}
                        </summary>
                        <div className="mt-4">
                            <EntrySnapshot entry={revision} />
                            <p className="mt-4 text-xs text-[#76847c]">次にすること</p>
                            <p className="mt-2 whitespace-pre-wrap text-sm leading-7">{revision.next_action}</p>
                        </div>
                    </details>
                ))}
            </div>
        </details>
    );
}
