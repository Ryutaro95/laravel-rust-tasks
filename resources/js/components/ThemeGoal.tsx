import Markdown from './Markdown';

export default function ThemeGoal({ goal, onEdit }: { goal: string | null; onEdit: () => void }) {
    return (
        <section className="panel mb-8" aria-labelledby="theme-goal-heading">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 id="theme-goal-heading" className="text-lg font-bold">
                    学習のゴール <span className="optional">任意</span>
                </h2>
                <button type="button" className="button-secondary" onClick={onEdit}>
                    {goal ? 'ゴールを編集' : 'ゴールを追加'}
                </button>
            </div>
            {goal ? (
                <Markdown>{goal}</Markdown>
            ) : (
                <p className="text-sm leading-7 text-[#76847c]">
                    ゴールはまだ設定されていません。目指す状態や完成の目安をMarkdownで残せます。
                    <br />
                    ゴールが決まっていなくても、このまま学習を記録できます。
                </p>
            )}
        </section>
    );
}
