import { commitFiles, isAdmin, readRepoFile, unauthorized } from "@/app/utils/admin";

export const dynamic = "force-dynamic";

const WIDTHS = [480, 960, 1600];

interface ImageMeta {
    date: string;
    comment: string;
    tags: string[];
    inGallery: boolean;
    images: { name: string; width: number; height: number; blurDataURL: string }[];
}

type Description = Record<string, { date: string; comment: string; tags: string[] }>;

function formatDescription(description: Description): string {
    const entries = Object.entries(description).map(
        ([name, info]) =>
            `    ${JSON.stringify(name)}: {\n` +
            Object.entries(info)
                .map(([key, value]) => {
                    const v = Array.isArray(value)
                        ? `[${value.map((t) => JSON.stringify(t)).join(", ")}]`
                        : JSON.stringify(value);
                    return `        ${JSON.stringify(key)}: ${v}`;
                })
                .join(",\n") +
            "\n    }",
    );
    return `{\n${entries.join(",\n")}\n}\n`;
}

export async function POST(request: Request) {
    if (!(await isAdmin(request))) return unauthorized();

    const form = await request.formData();
    const meta = JSON.parse(String(form.get("meta"))) as ImageMeta;
    if (!meta.images?.length) {
        return Response.json({ error: "No images" }, { status: 400 });
    }

    const [photosText, descriptionText] = await Promise.all([
        readRepoFile("app/photos.json"),
        readRepoFile("public/images/description.json"),
    ]);
    const photos = JSON.parse(photosText ?? "{}") as Record<string, unknown>;
    const description = JSON.parse(descriptionText ?? "{}") as Description;

    const files: { path: string; content: string | Uint8Array }[] = [];
    for (const { name, width, height, blurDataURL } of meta.images) {
        if (!/^[\w-]+\.jpg$/.test(name)) {
            return Response.json({ error: `Bad file name: ${name}` }, { status: 400 });
        }
        if (`/images/${name}` in photos) {
            return Response.json({ error: `${name} already exists` }, { status: 409 });
        }
        const base = name.replace(/\.jpg$/, "");
        const variants: [string, string][] = [
            [name, `public/images/${name}`],
            ...WIDTHS.map((w): [string, string] => [`${name}@${w}`, `public/images/${w}/${base}.webp`]),
        ];
        for (const [field, path] of variants) {
            const file = form.get(field);
            if (!(file instanceof Blob)) {
                return Response.json({ error: `Missing ${field}` }, { status: 400 });
            }
            files.push({ path, content: new Uint8Array(await file.arrayBuffer()) });
        }
        photos[`/images/${name}`] = { width, height, blurDataURL };
        if (meta.inGallery) {
            description[name] = { date: meta.date, comment: meta.comment, tags: meta.tags };
        }
    }

    const sortedPhotos = Object.fromEntries(Object.entries(photos).sort(([a], [b]) => (a < b ? -1 : 1)));
    files.push({ path: "app/photos.json", content: JSON.stringify(sortedPhotos, null, 1) + "\n" });
    if (meta.inGallery) {
        files.push({ path: "public/images/description.json", content: formatDescription(description) });
    }

    const names = meta.images.map((i) => i.name);
    try {
        const url = await commitFiles(files, `add photos: ${names.join(", ")}`);
        return Response.json({ url, paths: names.map((n) => `/images/${n}`) });
    } catch (e) {
        return Response.json({ error: `GitHub commit failed: ${(e as Error).message}` }, { status: 502 });
    }
}

export async function GET(request: Request) {
    if (!(await isAdmin(request))) return unauthorized();

    const [photosText, descriptionText] = await Promise.all([
        readRepoFile("app/photos.json"),
        readRepoFile("public/images/description.json"),
    ]);
    const photos = JSON.parse(photosText ?? "{}") as Record<string, unknown>;
    const description = JSON.parse(descriptionText ?? "{}") as Description;
    const names = Object.keys(photos)
        .filter((key) => /^\/images\/[^/]+$/.test(key))
        .map((key) => key.slice("/images/".length));
    return Response.json({
        photos: names.map((name) => ({ name, ...(description[name] ?? {}), inGallery: name in description })),
    });
}

export async function PUT(request: Request) {
    if (!(await isAdmin(request))) return unauthorized();

    const { name, date, comment, tags, inGallery } = (await request.json()) as {
        name: string;
        date: string;
        comment: string;
        tags: string[];
        inGallery: boolean;
    };
    const [photosText, descriptionText] = await Promise.all([
        readRepoFile("app/photos.json"),
        readRepoFile("public/images/description.json"),
    ]);
    if (!(`/images/${name}` in JSON.parse(photosText ?? "{}"))) {
        return Response.json({ error: `${name} doesn't exist` }, { status: 404 });
    }
    const description = JSON.parse(descriptionText ?? "{}") as Description;
    if (inGallery) {
        description[name] = { date, comment, tags };
    } else {
        delete description[name];
    }

    try {
        const url = await commitFiles(
            [{ path: "public/images/description.json", content: formatDescription(description) }],
            `edit photo: ${name}`,
        );
        return Response.json({ url });
    } catch (e) {
        return Response.json({ error: `GitHub commit failed: ${(e as Error).message}` }, { status: 502 });
    }
}
