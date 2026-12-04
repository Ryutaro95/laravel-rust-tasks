import { Form } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import Markdown from './Markdown';
import { FormErrors } from './StudyLayout';
import { kinds, type Theme } from '../types/study';

export default function ThemeForm({
    theme,
    onSaved,
    goalFocusRequest = 0,
}: {
    theme?: Theme;
    onSaved?: () => void;
    goalFocusRequest?: number;
}) {
    const [goal, setGoal] = useState(theme?.goal ?? '');
    const [previewGoal, setPreviewGoal] = useState(false);
    const goalField = useRef<HTMLTextAreaElement>(null);
    useEffect(() => {
        if (goalFocusRequest === 0) return;
        setPreviewGoal(false);
        const frame = requestAnimationFrame(() => {
            goalField.current?.focus({ preventScroll: true });
            goalField.current?.scrollIntoView({ block: 'center' });
        });
        return () => cancelAnimationFrame(frame);
    }, [goalFocusRequest]);
    return (
        <Form
            action={theme ? `/themes/${theme.slug}` : '/themes'}
            method={theme ? 'patch' : 'post'}
            onSuccess={onSaved}
        >
            {({ errors, processing }) => (
                <div className="grid gap-5">
                    <FormErrors errors={errors} />
                    <label className="field-label">
                        テーマ名
                        <input
                            name="title"
                            required
                            maxLength={200}
                            defaultValue={theme?.title}
                            placeholder="例：RustでWebブラウザを自作する"
                            className="field"
                        />
                    </label>
                    {!theme && (
                        <label className="field-label">
                            識別名
                            <input
                                name="slug"
                                required
                                maxLength={80}
                                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                                placeholder="例：rust-browser"
                                className="field"
                            />
                            <span className="text-xs font-normal text-[#76847c]">
                                CLIやURLで使う名前です。半角英小文字・数字・ハイフンで指定します。
                            </span>
                        </label>
                    )}
                    <label className="field-label">
                        種類
                        <select name="kind" defaultValue={theme?.kind ?? 'book'} className="field">
                            {Object.entries(kinds).map(([value, label]) => (
                                <option key={value} value={value}>
                                    {label}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="field-label">
                        学ぶ目的 <span className="optional">任意</span>
                        <textarea
                            name="purpose"
                            maxLength={10000}
                            rows={2}
                            defaultValue={theme?.purpose ?? ''}
                            placeholder="この学習でできるようになりたいこと"
                            className="field"
                        />
                    </label>
                    <label className="field-label">
                        教材・関連リンク <span className="optional">任意</span>
                        <input
                            name="source_location"
                            maxLength={2000}
                            defaultValue={theme?.source_location ?? ''}
                            placeholder="書名、問題のURL、GitHubリポジトリなど"
                            className="field"
                        />
                    </label>
                    <div className="grid gap-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <label htmlFor="theme-goal" className="text-sm font-medium">
                                学習のゴール <span className="optional">任意 · Markdown</span>
                            </label>
                            <button
                                type="button"
                                className="button-secondary"
                                aria-pressed={previewGoal}
                                onClick={() => setPreviewGoal(!previewGoal)}
                            >
                                {previewGoal ? '編集に戻る' : 'プレビュー'}
                            </button>
                        </div>
                        <textarea
                            ref={goalField}
                            id="theme-goal"
                            name="goal"
                            maxLength={50000}
                            rows={9}
                            value={goal}
                            onChange={(event) => setGoal(event.target.value)}
                            hidden={previewGoal}
                            className={previewGoal ? 'hidden' : 'field font-mono'}
                            placeholder={
                                '## できるようになりたいこと\n学習を再開できる管理アプリを作る\n\n## できたらゴール\n- [ ] ブラウザーで記録を読み書きできる\n- [ ] AIエージェントから続きを確認できる'
                            }
                        />
                        {previewGoal && (
                            <div className="min-h-40 rounded-lg border border-[#d5ddd1] bg-white p-4">
                                {goal.trim() ? (
                                    <Markdown>{goal}</Markdown>
                                ) : (
                                    <p className="text-sm text-[#89968b]">
                                        ゴールを入力すると、ここで表示を確認できます。
                                    </p>
                                )}
                            </div>
                        )}
                        <p className="text-xs leading-6 text-[#76847c]">
                            決まっていることだけで大丈夫です。見出し・箇条書き・チェックリストが使えます。ゴールがない学習は空欄のまま進められます。
                        </p>
                    </div>
                    <button type="submit" disabled={processing} className="button-primary justify-self-start">
                        {processing ? '保存中…' : theme ? 'テーマを保存' : 'テーマを作成'}
                    </button>
                </div>
            )}
        </Form>
    );
}
