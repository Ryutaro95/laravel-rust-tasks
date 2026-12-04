export interface Snapshot {
    progress: string;
    next_action: string;
    understood: string | null;
    questions: string | null;
    code_location: string | null;
}

export interface Revision extends Snapshot {
    id: number;
    version: number;
    created_at: string;
}

export interface Entry extends Snapshot {
    id: number;
    theme_id: number;
    version: number;
    created_at: string;
    updated_at: string;
    revisions?: Revision[];
}

export interface Theme {
    id: number;
    slug: string;
    title: string;
    kind: string;
    purpose: string | null;
    goal: string | null;
    source_location: string | null;
    latest_entry?: Entry | null;
}

export const kinds: Record<string, string> = {
    book: '技術書',
    course: '講座',
    project: '個人開発',
    practice: '問題演習',
};

export function formatDate(value: string) {
    return new Intl.DateTimeFormat('ja-JP', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Tokyo',
    }).format(new Date(value));
}

export function safeLink(value: string): string | undefined {
    try {
        const url = new URL(value);
        return ['http:', 'https:'].includes(url.protocol) ? url.href : undefined;
    } catch {
        return undefined;
    }
}
