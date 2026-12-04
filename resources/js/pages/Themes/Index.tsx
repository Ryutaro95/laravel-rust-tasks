import { Link } from '@inertiajs/react';
import { useState } from 'react';
import StudyLayout from '../../components/StudyLayout';
import ThemeForm from '../../components/ThemeForm';
import { formatDate, kinds, type Theme } from '../../types/study';

export default function Index({ themes }: { themes: Theme[] }) {
    const [creating, setCreating] = useState(false);
    const [search, setSearch] = useState('');
    const filtered = themes.filter((theme) =>
        `${theme.title} ${theme.purpose ?? ''}`.toLowerCase().includes(search.toLowerCase()),
    );
    return (
        <StudyLayout>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
                <div>
                    <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[#6f8578]">YOUR LEARNING SPACE</p>
                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">学びの続きを、始めよう。</h1>
                    <p className="mt-4 text-sm leading-7 text-[#76847c]">
                        前回の到達点と、次の一歩。
                        <br className="sm:hidden" />
                        時間が空いても、ここから再開できます。
                    </p>
                </div>
                <button
                    type="button"
                    className="button-primary"
                    aria-expanded={creating}
                    aria-controls="new-theme"
                    onClick={() => setCreating(!creating)}
                >
                    {creating ? '閉じる' : '＋ テーマを追加'}
                </button>
            </div>
            {creating && (
                <section id="new-theme" className="panel mb-10 max-w-2xl">
                    <h2 className="mb-6 text-xl font-semibold">新しい学習テーマ</h2>
                    <ThemeForm onSaved={() => setCreating(false)} />
                </section>
            )}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-sm font-semibold">
                    学習テーマ{' '}
                    <span className="ml-2 rounded-full bg-[#e6eae0] px-2.5 py-1 text-xs">{themes.length}</span>
                </h2>
                <label className="sr-only" htmlFor="theme-search">
                    テーマを検索
                </label>
                <input
                    id="theme-search"
                    type="search"
                    placeholder="テーマを検索…"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="field w-full sm:w-64"
                />
            </div>
            {themes.length === 0 ? (
                <div className="panel py-16 text-center">
                    <p className="mb-4 text-4xl" aria-hidden="true">
                        ↳
                    </p>
                    <h2 className="text-xl font-semibold">最初の学習テーマを作りましょう</h2>
                    <p className="mt-3 text-sm leading-7 text-[#76847c]">
                        途中の本、挑戦中の問題、作りかけのアプリ。
                        <br />
                        次に再開したい学習を、ひとつ登録してください。
                    </p>
                    <button type="button" onClick={() => setCreating(true)} className="button-primary mt-6">
                        テーマを追加する
                    </button>
                </div>
            ) : filtered.length === 0 ? (
                <p className="panel text-sm text-[#76847c]">一致するテーマがありません。</p>
            ) : (
                <div className="grid items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((theme) => (
                        <article
                            key={theme.id}
                            className="panel flex flex-col transition hover:border-[#a8bcaa] hover:shadow-sm"
                        >
                            <div className="mb-5 flex items-center justify-between gap-3">
                                <span className="rounded-md bg-[#edf1e8] px-2.5 py-1 text-xs font-medium text-[#55705b]">
                                    {kinds[theme.kind] ?? theme.kind}
                                </span>
                                <span className="text-xs text-[#76847c]">
                                    {theme.latest_entry ? '続きがあります' : 'これから'}
                                </span>
                            </div>
                            <h3 className="mb-3 text-lg font-bold leading-8">
                                <Link href={`/themes/${theme.slug}`} className="hover:text-[#245e4e]">
                                    {theme.title}
                                </Link>
                            </h3>
                            {theme.purpose && (
                                <p className="mb-5 line-clamp-2 text-sm leading-6 text-[#76847c]">{theme.purpose}</p>
                            )}
                            <div className="my-2 grow rounded-xl bg-[#f4f5ee] p-4">
                                <p className="mb-2 text-xs font-semibold text-[#55705b]">次にすること</p>
                                <p className="line-clamp-4 whitespace-pre-wrap text-sm leading-7">
                                    {theme.latest_entry?.next_action ??
                                        '最初の記録を残して、次回の自分に引き継ぎましょう。'}
                                </p>
                            </div>
                            <p className="mt-5 text-xs text-[#76847c]">
                                最終学習：
                                {theme.latest_entry
                                    ? formatDate(theme.latest_entry.created_at)
                                    : 'まだ記録がありません'}
                            </p>
                            <Link
                                href={`/themes/${theme.slug}`}
                                className="mt-5 flex items-center justify-between border-t border-[#e4e8e0] pt-5 text-sm font-semibold text-[#245e4e]"
                            >
                                <span>{theme.latest_entry ? '続きを確認する' : '最初の記録を残す'}</span>
                                <span aria-hidden="true">↗</span>
                            </Link>
                        </article>
                    ))}
                </div>
            )}
        </StudyLayout>
    );
}
