import Link from "next/link";
import { Blog } from "../types";

export default function BlogsList({ blogs }: { blogs: Blog[] }) {
    if (!blogs.length) {
        return <p className="text-base/relaxed opacity-60">No posts yet.</p>;
    }

    return (
        <ul className="flex flex-col divide-y divide-foreground/10 border-y border-foreground/10">
            {blogs.map((blog) => (
                <li key={blog.source}>
                    <Link
                        href={`/blogger/${blog.source.replace(/\.mdx$/, "")}`}
                        className="group flex items-baseline justify-between gap-4 py-3"
                    >
                        <span className="flex items-baseline gap-2 text-base/relaxed underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-foreground">
                            {blog.title}
                        </span>
                        <div className="flex gap-2">
                            {blog.isPinned && (
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="shrink-0 self-center opacity-60"
                                    role="img"
                                    aria-label="Pinned"
                                >
                                    <title>Pinned</title>
                                    <path d="M12 17v5" />
                                    <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                                </svg>
                            )}
                            <time
                                dateTime={blog.date.toISOString()}
                                className="shrink-0 font-mono text-xs opacity-60"
                            >
                                {blog.date.toISOString().slice(0, 10)}
                            </time>
                        </div>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
