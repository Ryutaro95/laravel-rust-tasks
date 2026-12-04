import { Form } from '@inertiajs/react';
import { FormErrors } from './StudyLayout';
import { kinds, type Theme } from '../types/study';

export default function ThemeForm({ theme, onSaved }: { theme?: Theme; onSaved?: () => void }) {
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
                    <button type="submit" disabled={processing} className="button-primary justify-self-start">
                        {processing ? '保存中…' : theme ? 'テーマを保存' : 'テーマを作成'}
                    </button>
                </div>
            )}
        </Form>
    );
}
