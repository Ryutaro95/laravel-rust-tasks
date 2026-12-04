import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

export default function StudyLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-[#f6f5f0] text-[#283b37]">
            <header className="border-b border-[#dfe4dc] bg-[#fbfcf8]">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5 sm:px-10">
                    <Link href="/" className="flex items-center gap-3" aria-label="つづきから ホーム">
                        <span
                            className="flex size-9 items-center justify-center rounded-xl bg-[#245e4e] text-lg font-semibold text-white"
                            aria-hidden="true"
                        >
                            ↳
                        </span>
                        <span className="text-lg font-bold tracking-wider">
                            つづきから
                            <span className="ml-3 hidden text-xs font-normal tracking-normal text-[#76847c] sm:inline">
                                学びの続きを、ここから。
                            </span>
                        </span>
                    </Link>
                    <span className="text-xs tracking-widest text-[#76847c]">LEARNING JOURNAL</span>
                </div>
            </header>
            <main className="mx-auto max-w-6xl px-6 py-10 sm:px-10 sm:py-14">{children}</main>
            <footer className="mx-auto max-w-6xl px-6 py-8 text-xs text-[#76847c] sm:px-10">
                小さな記録が、次の一歩につながる。
            </footer>
        </div>
    );
}

export function FormErrors({ errors }: { errors: Record<string, unknown> }) {
    if (Object.keys(errors).length === 0) return null;
    return (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">
            {Object.entries(errors).map(([field, message]) => (
                <p key={field}>{String(message)}</p>
            ))}
        </div>
    );
}
