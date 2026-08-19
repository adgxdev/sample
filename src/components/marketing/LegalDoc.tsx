import type { ReactNode } from "react";
import { formatDate } from "@/lib/format";

/** A section of a legal document. `body` is an array of paragraphs or lists. */
export interface LegalSection {
  id: string;
  heading: string;
  body: LegalBlock[];
}

export type LegalBlock =
  | { kind: "p"; text: ReactNode }
  | { kind: "list"; items: ReactNode[] };

/**
 * Structured legal-document renderer with a sticky table of contents. Content
 * is plain data (see data/legal.ts) so terms/privacy/risk share one layout and
 * stay consistent. Not legal advice — placeholder language for a demo build.
 */
export function LegalDoc({
  sections,
  updatedAt,
  intro,
}: {
  sections: LegalSection[];
  updatedAt: string;
  intro?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
        {/* Table of contents */}
        <aside className="lg:sticky lg:top-24 lg:h-max">
          <p className="text-xs font-semibold uppercase tracking-wider text-faint">On this page</p>
          <nav className="mt-3 space-y-1" aria-label="Table of contents">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="focus-ring block rounded-lg px-3 py-1.5 text-sm text-muted transition-colors hover:bg-elevated/60 hover:text-ink"
              >
                {s.heading}
              </a>
            ))}
          </nav>
        </aside>

        {/* Body */}
        <article className="min-w-0">
          <p className="text-sm text-faint">Last updated {formatDate(updatedAt, { year: "numeric", month: "long", day: "numeric" })}</p>
          {intro ? <div className="mt-4 rounded-2xl border border-line-strong/12 bg-surface p-5 text-sm leading-relaxed text-muted">{intro}</div> : null}

          <div className="mt-8 space-y-10">
            {sections.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-24">
                <h2 className="font-display text-xl font-semibold text-ink">{s.heading}</h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted">
                  {s.body.map((block, i) =>
                    block.kind === "p" ? (
                      <p key={i}>{block.text}</p>
                    ) : (
                      <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-faint">
                        {block.items.map((it, j) => (
                          <li key={j}>{it}</li>
                        ))}
                      </ul>
                    ),
                  )}
                </div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
