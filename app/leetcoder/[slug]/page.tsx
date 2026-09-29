import { fetchSolution, parseSolution } from "@/app/utils/server_utils";
import { notFound } from "next/navigation";
import hljs from "highlight.js";
import python from "highlight.js/lib/languages/python";
import { LinkSvg } from "@/app/components/svgs";

hljs.registerLanguage("python", python);

const DIFFICULTY_COLORS: Record<string, string> = {
    Easy: "text-[#00b8a3] bg-[#00b8a3]/15",
    Medium: "text-[#ffc01e] bg-[#ffc01e]/15",
    Hard: "text-[#ff375f] bg-[#ff375f]/15",
};

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const [month, day] = slug.split("-");
    const solution = await fetchSolution(month, day);
    if (!solution) {
        return notFound();
    }
    const { url, name, description, code, difficulty, tags, runtime, memory } =
        parseSolution(solution);
    const highlightedCode = hljs.highlight(code.trim(), { language: "python" }).value;
    const paragraphs = description
        .join("\n")
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);

    return (
        <article className="mt-3 flex w-full flex-col gap-6 sm:mt-6">
            <header className="flex flex-col gap-2">
                <p className="text-xs uppercase tracking-[1.5px] opacity-55">
                    {month} {day}
                </p>
                <h1 className="text-2xl/snug font-medium tracking-tight">
                    {name}
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open problem on LeetCode"
                        title="Open problem on LeetCode"
                        className="inline-flex size-6.5 flex-none items-center justify-center bg-background leading-none transition-colors hover:bg-[color-mix(in_oklab,var(--background)_88%,var(--foreground))]"
                    >
                        <LinkSvg />
                    </a>
                </h1>
                <span
                    className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-medium ${DIFFICULTY_COLORS[difficulty] ?? "bg-foreground/10 opacity-70"}`}
                >
                    {difficulty}
                </span>
            </header>

            {paragraphs.length > 0 && (
                <div className="flex max-w-prose flex-col gap-3 text-base/relaxed opacity-85">
                    {paragraphs.map((paragraph, i) => (
                        <p key={i} className="whitespace-pre-line">
                            {paragraph}
                        </p>
                    ))}
                </div>
            )}

            <pre className="overflow-x-auto rounded-xl border border-foreground/10 bg-foreground/5 p-4">
                <code
                    className="font-mono text-sm/relaxed"
                    dangerouslySetInnerHTML={{ __html: highlightedCode }}
                />
            </pre>

            <footer className="flex flex-col gap-4 sm:justify-between">
                {tags.some(Boolean) && (
                    <ul className="flex flex-wrap gap-2">
                        {tags.filter(Boolean).map((tag) => (
                            <li
                                key={tag}
                                className="rounded-full border border-foreground/40 px-2 font-mono text-xs/relaxed opacity-80"
                            >
                                {tag}
                            </li>
                        ))}
                    </ul>
                )}
                <div className="w-full overflow-hidden rounded-xl border border-foreground/10 sm:max-w-sm">
                    <table className="w-full border-collapse font-mono text-[0.8rem]">
                        <tbody className="divide-y divide-foreground/10">
                            {[
                                ["Runtime", runtime],
                                ["Memory", memory],
                            ].map(([label, beats]) => (
                                <tr key={label}>
                                    <th
                                        scope="row"
                                        className="w-0 px-4 py-3 text-left font-normal uppercase tracking-[1.5px] whitespace-nowrap opacity-55"
                                    >
                                        {label}
                                    </th>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/10">
                                                <div
                                                    className="h-full rounded-full bg-foreground"
                                                    style={{ width: `${beats}%` }}
                                                />
                                            </div>
                                            <span className="whitespace-nowrap">
                                                Beats {beats}%
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </footer>
        </article>
    );
}
