import { fetchSolution, parseSolution } from "@/app/utils/server_utils";
import Link from "next/link";
import { notFound } from "next/navigation";
import hljs from "highlight.js";
import python from "highlight.js/lib/languages/python";
import { LinkSvg } from "@/app/components/svgs";

hljs.registerLanguage("python", python);

export const revalidate = 3600;

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const [month, day] = slug.split("-");
    const solution = await fetchSolution(month, day);
    if (!solution) {
        return notFound();
    }
    const { url, name, description, code, difficulty, tags } = parseSolution(solution);
    const highlightedCode = hljs.highlight(code.trim(), { language: "python" }).value;
    const paragraphs = description
        .join("\n")
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);

    const shownTags = tags.filter(Boolean);

    return (
        <article className="mt-3 flex w-full flex-col sm:mt-6">
            <Link
                href="/leetcoder"
                className="mb-6 w-fit font-mono text-xs uppercase tracking-widest opacity-55 transition-opacity hover:opacity-100"
            >
                ← All solutions
            </Link>

            <header className="flex flex-col gap-3 border-b border-foreground/10 pb-6">
                <div className="flex items-center gap-3">
                    <span className="font-mono text-xs uppercase tracking-[1.5px] opacity-55">
                        {month} {day}
                    </span>
                    <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium dark:bg-[#3c3c3c] bg-[#f0f0f0]`}
                        style={{ color: `var(--difficulty-${difficulty.toLowerCase()})` }}
                    >
                        {difficulty}
                    </span>
                </div>
                <h1 className="text-3xl/tight font-semibold tracking-tight">
                    {name}
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open problem on LeetCode"
                        title="Open problem on LeetCode"
                        className="ml-3 inline-flex size-7 -translate-y-0.75 items-center justify-center rounded-full border border-foreground/20 align-middle opacity-70 transition hover:border-foreground/60 hover:opacity-100"
                    >
                        <LinkSvg />
                    </a>
                </h1>
                {shownTags.length > 0 && (
                    <ul className="flex flex-wrap gap-2">
                        {shownTags.map((tag) => (
                            <li
                                key={tag}
                                className="rounded-full border border-foreground/15 px-2 font-mono text-xs/relaxed opacity-70"
                            >
                                {tag}
                            </li>
                        ))}
                    </ul>
                )}
            </header>

            <div className="flex flex-col gap-10 pt-8 lg:flex-row lg:items-start lg:gap-12">
                {paragraphs.length > 0 && (
                    <section className="flex flex-col gap-3 lg:sticky lg:top-20 lg:w-2/5 lg:flex-none">
                        <h2 className="font-mono text-xs uppercase tracking-[1.5px] opacity-55">
                            Problem
                        </h2>
                        <div className="flex max-w-prose flex-col gap-3 text-base/relaxed opacity-85">
                            {paragraphs.map((paragraph, i) => (
                                <p key={i} className="whitespace-pre-line">
                                    {paragraph}
                                </p>
                            ))}
                        </div>
                    </section>
                )}

                <section className="flex min-w-0 flex-1 flex-col gap-3">
                    <h2 className="font-mono text-xs uppercase tracking-[1.5px] opacity-55">
                        Solution
                    </h2>
                    <div className="overflow-hidden rounded-xl border border-foreground/10 bg-foreground/5">
                        <pre className="overflow-x-auto p-4">
                            <code
                                className="font-mono text-sm/relaxed"
                                dangerouslySetInnerHTML={{ __html: highlightedCode }}
                            />
                        </pre>
                    </div>
                </section>
            </div>
        </article>
    );
}
