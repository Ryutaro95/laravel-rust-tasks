import { Form } from '@inertiajs/react';
import { FormErrors } from './StudyLayout';
import type { Entry, Theme } from '../types/study';

export default function EntryForm({
    theme,
    previous,
    editing = false,
    onSaved,
}: {
    theme: Theme;
    previous?: Entry | null;
    editing?: boolean;
    onSaved?: () => void;
}) {
    return (
        <Form
            action={
                editing && previous ? `/themes/${theme.slug}/entries/${previous.id}` : `/themes/${theme.slug}/entries`
            }
            method={editing ? 'patch' : 'post'}
            onSuccess={onSaved}
            options={{ preserveScroll: true }}
        >
            {({ errors, processing }) => (
                <div className="grid gap-5">
                    <FormErrors errors={errors} />
                    {editing ? (
                        <input type="hidden" name="version" value={previous?.version ?? 1} />
                    ) : (
                        <>
                            <input type="hidden" name="base_entry_id" value={previous?.id ?? 0} />
                            {previous && <input type="hidden" name="base_version" value={previous.version} />}
                        </>
                    )}
                    <label className="field-label">
                        どこまで進んだ？
                        <textarea
                            name="progress"
                            required
                            maxLength={10000}
                            rows={3}
                            defaultValue={previous?.progress ?? ''}
                            placeholder="例：第3章 p.82まで。接続受付を実装した。"
                            className="field"
                        />
                    </label>
                    <label className="field-label">
                        次にすること
                        <textarea
                            name="next_action"
                            required
                            maxLength={10000}
                            rows={3}
                            defaultValue={previous?.next_action ?? ''}
                            placeholder="例：p.83のサンプルを動かして、端末2つから接続する。"
                            className="field"
                        />
                        <span className="text-xs font-normal text-[#76847c]">
                            次回すぐに手を動かせる、具体的な一歩を残しましょう。
                        </span>
                    </label>
                    <details className="rounded-xl border border-[#e0e5dd] p-4" open={editing || undefined}>
                        <summary className="cursor-pointer text-sm font-medium">
                            理解したこと・疑問・コードの場所 <span className="optional">任意</span>
                        </summary>
                        <div className="mt-5 grid gap-5">
                            <label className="field-label">
                                理解したこと
                                <textarea
                                    name="understood"
                                    maxLength={20000}
                                    rows={3}
                                    defaultValue={previous?.understood ?? ''}
                                    placeholder="自分の言葉で説明できるようになったこと"
                                    className="field"
                                />
                            </label>
                            <label className="field-label">
                                まだ曖昧なこと・疑問
                                <textarea
                                    name="questions"
                                    maxLength={20000}
                                    rows={3}
                                    defaultValue={previous?.questions ?? ''}
                                    placeholder="詰まったこと、後で確かめたいこと"
                                    className="field"
                                />
                            </label>
                            <label className="field-label">
                                コードの場所
                                <input
                                    name="code_location"
                                    maxLength={2000}
                                    defaultValue={previous?.code_location ?? ''}
                                    placeholder="ローカルのパス、ブランチ、コミットURLなど"
                                    className="field"
                                />
                            </label>
                        </div>
                    </details>
                    <button type="submit" disabled={processing} className="button-primary justify-self-start">
                        {processing ? '保存中…' : editing ? '訂正を保存' : '学習記録を保存'}
                    </button>
                </div>
            )}
        </Form>
    );
}
