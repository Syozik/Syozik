import Link from "next/link";
import { notFound } from "next/navigation";
import { components } from "@/mdx-components";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    let Post, metadata;
    try {
        ({ default: Post, metadata } = await import(`@/blogs/${slug}.mdx`));
    } catch {
        notFound();
    }
    return (
        <article className="mt-3 flex max-w-prose flex-col sm:mt-6">
            <Link
                href="/blogger"
                className="mb-6 w-fit font-mono text-xs uppercase tracking-widest opacity-55 transition-opacity hover:opacity-100"
            >
                ← All posts
            </Link>
            <div className="flex flex-col gap-2 border-b border-foreground/10 pb-6">
                <h1 className="text-3xl/tight font-semibold tracking-tight">
                    {metadata.title ?? "UNKNOWN ARTICLE"}
                </h1>
                <time className="font-mono text-xs opacity-60">
                    {metadata.date ?? "1984-10-01"}
                </time>
            </div>
            <div className="pt-2 [&>*:first-child]:mt-4">
                <Post components={components} />
            </div>
        </article>
    );
}
