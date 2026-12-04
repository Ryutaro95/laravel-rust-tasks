import { safeLink, type Snapshot } from '../types/study';

export default function EntrySnapshot({ entry }: { entry: Snapshot }) {
    return (
        <dl className="grid gap-5 text-sm">
            <div>
                <dt className="mb-2 text-xs font-semibold tracking-wide text-[#76847c]">前回の到達点</dt>
                <dd className="whitespace-pre-wrap leading-7">{entry.progress}</dd>
            </div>
            {entry.understood && (
                <div>
                    <dt className="mb-2 text-xs font-semibold tracking-wide text-[#76847c]">理解したこと</dt>
                    <dd className="whitespace-pre-wrap leading-7">{entry.understood}</dd>
                </div>
            )}
            {entry.questions && (
                <div>
                    <dt className="mb-2 text-xs font-semibold tracking-wide text-[#76847c]">まだ曖昧なこと・疑問</dt>
                    <dd className="whitespace-pre-wrap leading-7">{entry.questions}</dd>
                </div>
            )}
            {entry.code_location && (
                <div>
                    <dt className="mb-2 text-xs font-semibold tracking-wide text-[#76847c]">コードの場所</dt>
                    <dd className="break-all">
                        {safeLink(entry.code_location) ? (
                            <a
                                href={safeLink(entry.code_location)}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#245e4e] underline underline-offset-4"
                            >
                                {entry.code_location}
                            </a>
                        ) : (
                            entry.code_location
                        )}
                    </dd>
                </div>
            )}
        </dl>
    );
}
