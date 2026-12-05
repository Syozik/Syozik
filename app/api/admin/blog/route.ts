import { commitFiles, isAdmin, listRepoDir, readRepoFile, unauthorized } from "@/app/utils/admin";

export const dynamic = "force-dynamic";

interface BlogInput {
    slug: string;
    title: string;
    date: string;
    isPinned?: boolean;
    isHidden?: boolean;
    body: string;
}

const SLUG = /^[a-z0-9][a-z0-9+_-]*$/i;
const error = (message: string, status: number) => Response.json({ error: message }, { status });

function parseBlog(slug: string, source: string): BlogInput | null {
    const match = source.match(/^export const metadata = \{([\s\S]*?)\n\};?\n/);
    if (!match) return null;
    const field = (key: string) => match[1].match(new RegExp(`^\\s*${key}:\\s*(.*?),?\\s*$`, "m"))?.[1];
    const title = field("title");
    const date = field("date");
    if (!title || !date) return null;
    try {
        return {
            slug,
            title: JSON.parse(title),
            date: JSON.parse(date),
            isPinned: field("isPinned") === "true",
            isHidden: field("isHidden") === "true",
            body: source.slice(match[0].length).trim(),
        };
    } catch {
        return null;
    }
}

function renderBlog({ title, date, isPinned, isHidden, body }: BlogInput): string {
    const metadata = [
        `    title: ${JSON.stringify(title.trim())},`,
        `    date: ${JSON.stringify(date)},`,
        isPinned && "    isPinned: true,",
        isHidden && "    isHidden: true,",
    ].filter(Boolean);
    const text = body?.trim();
    return `export const metadata = {\n${metadata.join("\n")}\n};\n${text ? `\n${text}\n` : ""}`;
}

export async function GET(request: Request) {
    if (!(await isAdmin(request))) return unauthorized();

    const slug = new URL(request.url).searchParams.get("slug");
    if (!slug) {
        const files = await listRepoDir("blogs");
        return Response.json({
            slugs: files.filter((f) => f.endsWith(".mdx")).map((f) => f.replace(/\.mdx$/, "")),
        });
    }
    if (!SLUG.test(slug)) return error("Bad slug", 400);
    const source = await readRepoFile(`blogs/${slug}.mdx`);
    if (source === null) return error("Not found", 404);
    const blog = parseBlog(slug, source);
    return blog ? Response.json(blog) : error("Couldn't parse the metadata block of this post", 422);
}

async function save(request: Request, isNew: boolean) {
    if (!(await isAdmin(request))) return unauthorized();

    const blog = (await request.json()) as BlogInput;
    if (!SLUG.test(blog.slug ?? "")) {
        return error("Slug may only contain letters, digits, +, _ and -", 400);
    }
    if (!blog.title?.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(blog.date ?? "")) {
        return error("Title and date are required", 400);
    }
    const path = `blogs/${blog.slug}.mdx`;
    const exists = (await readRepoFile(path)) !== null;
    if (isNew && exists) return error(`${path} already exists`, 409);
    if (!isNew && !exists) return error(`${path} doesn't exist`, 404);

    try {
        const message = `${isNew ? "add" : "edit"} blog: ${blog.title.trim()}`;
        const url = await commitFiles([{ path, content: renderBlog(blog) }], message);
        return Response.json({ url, path });
    } catch (e) {
        return error(`GitHub commit failed: ${(e as Error).message}`, 502);
    }
}

export const POST = (request: Request) => save(request, true);
export const PUT = (request: Request) => save(request, false);
