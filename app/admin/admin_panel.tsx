"use client";

import { FormEvent, ReactNode, useEffect, useState } from "react";
import { fileNameFor, processImage } from "./process_image";

const input = "w-full rounded border border-foreground/20 bg-transparent px-3 py-2 text-base";
const button =
    "w-fit rounded border border-foreground/30 px-4 py-2 font-mono text-xs uppercase tracking-widest transition-opacity hover:opacity-70 disabled:opacity-40";

type Status = { kind: "idle" | "busy" | "error" | "done"; text?: string; url?: string };

async function api(path: string, init: RequestInit) {
    const res = await fetch(path, init);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
    return data;
}

function StatusLine({ status }: { status: Status }) {
    if (status.kind === "idle") return null;
    return (
        <p className={`text-sm ${status.kind === "error" ? "text-red-500" : "opacity-70"}`}>
            {status.text}{" "}
            {status.url && (
                <a className="link" href={status.url} target="_blank" rel="noreferrer">
                    View commit
                </a>
            )}
        </p>
    );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="flex flex-col gap-4 border-t border-foreground/10 pt-6">
            <h2 className="text-xl/snug font-semibold">{title}</h2>
            {children}
        </section>
    );
}

function Login({ onLogin }: { onLogin: () => void }) {
    const [password, setPassword] = useState("");
    const [status, setStatus] = useState<Status>({ kind: "idle" });

    async function submit(e: FormEvent) {
        e.preventDefault();
        setStatus({ kind: "busy", text: "Checking…" });
        try {
            await api("/api/admin/login", { method: "POST", body: JSON.stringify({ password }) });
            onLogin();
        } catch (err) {
            setStatus({ kind: "error", text: (err as Error).message });
        }
    }

    return (
        <form onSubmit={submit} className="flex max-w-sm flex-col gap-3">
            <input
                type="password"
                className={input}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
            />
            <button className={button} disabled={status.kind === "busy"}>
                Log in
            </button>
            <StatusLine status={status} />
        </form>
    );
}

function slugify(title: string) {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9+]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function BlogForm({ mode }: { mode: "new" | "edit" }) {
    const [title, setTitle] = useState("");
    const [slug, setSlug] = useState("");
    const [slugEdited, setSlugEdited] = useState(false);
    const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [isPinned, setIsPinned] = useState(false);
    const [isHidden, setIsHidden] = useState(false);
    const [body, setBody] = useState("");
    const [status, setStatus] = useState<Status>({ kind: "idle" });
    const [slugs, setSlugs] = useState<string[]>([]);
    const [editing, setEditing] = useState("");
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        if (mode !== "edit") return;
        api("/api/admin/blog", { method: "GET" })
            .then((d) => setSlugs(d.slugs))
            .catch((err) => setStatus({ kind: "error", text: err.message }));
    }, [mode]);

    async function select(value: string) {
        setEditing(value);
        setLoaded(false);
        if (!value) {
            setStatus({ kind: "idle" });
            return;
        }
        setStatus({ kind: "busy", text: "Loading…" });
        try {
            const blog = await api(`/api/admin/blog?slug=${encodeURIComponent(value)}`, { method: "GET" });
            setTitle(blog.title);
            setSlug(blog.slug);
            setDate(blog.date);
            setIsPinned(blog.isPinned);
            setIsHidden(blog.isHidden);
            setBody(blog.body);
            setLoaded(true);
            setStatus({ kind: "idle" });
        } catch (err) {
            setStatus({ kind: "error", text: (err as Error).message });
        }
    }

    async function submit(e: FormEvent) {
        e.preventDefault();
        setStatus({ kind: "busy", text: "Committing…" });
        try {
            const { url, path } = await api("/api/admin/blog", {
                method: editing ? "PUT" : "POST",
                body: JSON.stringify({ slug, title, date, isPinned, isHidden, body }),
            });
            setStatus({ kind: "done", text: `Committed ${path}. It goes live after the next deploy.`, url });
            if (mode === "new") {
                setTitle("");
                setSlug("");
                setSlugEdited(false);
                setIsPinned(false);
                setIsHidden(false);
                setBody("");
            }
        } catch (err) {
            setStatus({ kind: "error", text: (err as Error).message });
        }
    }

    return (
        <form onSubmit={submit} className="flex flex-col gap-3">
            {mode === "edit" && (
                <select className={input} value={editing} onChange={(e) => select(e.target.value)}>
                    <option value="">Choose a post…</option>
                    {slugs.map((s) => (
                        <option key={s} value={s}>
                            {s}
                        </option>
                    ))}
                </select>
            )}
            {(mode === "new" || loaded) && (
                <>
                    <input
                        className={input}
                        placeholder="Title"
                        value={title}
                        onChange={(e) => {
                            setTitle(e.target.value);
                            if (!slugEdited) setSlug(slugify(e.target.value));
                        }}
                        required
                    />
                    <div className="flex flex-wrap gap-3">
                        <input
                            className={`${input} flex-1 font-mono text-sm`}
                            placeholder="slug"
                            value={slug}
                            disabled={!!editing}
                            onChange={(e) => {
                                setSlug(e.target.value);
                                setSlugEdited(true);
                            }}
                            required
                        />
                        <input
                            type="date"
                            className={`${input} w-auto`}
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            required
                        />
                    </div>
                    <div className="flex gap-6 text-sm">
                        <label className="flex items-center gap-2">
                            <input type="checkbox" checked={isPinned} onChange={(e) => setIsPinned(e.target.checked)} />
                            Pinned
                        </label>
                        <label className="flex items-center gap-2">
                            <input type="checkbox" checked={isHidden} onChange={(e) => setIsHidden(e.target.checked)} />
                            Hidden
                        </label>
                    </div>
                    <textarea
                        className={`${input} min-h-96 font-mono text-sm`}
                        placeholder="MDX body"
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                    />
                    <button className={button} disabled={status.kind === "busy"}>
                        {mode === "edit" ? "Save changes" : "Publish post"}
                    </button>
                </>
            )}
            <StatusLine status={status} />
        </form>
    );
}

function PhotoForm() {
    const [files, setFiles] = useState<{ file: File; name: string; preview: string }[]>([]);
    const [dragging, setDragging] = useState(false);
    const [date, setDate] = useState("");
    const [comment, setComment] = useState("");
    const [tags, setTags] = useState("");
    const [inGallery, setInGallery] = useState(true);
    const [status, setStatus] = useState<Status>({ kind: "idle" });
    const [paths, setPaths] = useState<string[]>([]);

    function addFiles(list: FileList | null) {
        const images = [...(list ?? [])].filter((file) => /^image\/(jpeg|png|webp)$/.test(file.type));
        setFiles([
            ...files,
            ...images.map((file) => ({ file, name: fileNameFor(file), preview: URL.createObjectURL(file) })),
        ]);
    }

    function removeFile(index: number) {
        URL.revokeObjectURL(files[index].preview);
        setFiles(files.filter((_, i) => i !== index));
    }

    async function submit(e: FormEvent) {
        e.preventDefault();
        setPaths([]);
        try {
            const form = new FormData();
            const images = [];
            for (const [i, { file, name }] of files.entries()) {
                setStatus({ kind: "busy", text: `Resizing ${i + 1}/${files.length}…` });
                const { files: blobs, ...info } = await processImage(file, name);
                images.push(info);
                for (const [field, blob] of Object.entries(blobs)) form.append(field, blob, field);
            }
            const meta = {
                date,
                comment,
                tags: tags
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean),
                inGallery,
                images,
            };
            form.append("meta", JSON.stringify(meta));
            setStatus({ kind: "busy", text: "Uploading and committing…" });
            const { url, paths } = await api("/api/admin/image", { method: "POST", body: form });
            setStatus({ kind: "done", text: `Committed ${files.length} photo(s). Live after the next deploy.`, url });
            setPaths(paths);
            files.forEach((f) => URL.revokeObjectURL(f.preview));
            setFiles([]);
        } catch (err) {
            setStatus({ kind: "error", text: (err as Error).message });
        }
    }

    return (
        <form onSubmit={submit} className="flex flex-col gap-3">
            <label
                className={`flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed px-6 py-10 text-center transition-colors ${
                    dragging ? "border-foreground bg-foreground/5" : "border-foreground/30 hover:border-foreground/60"
                }`}
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    addFiles(e.dataTransfer.files);
                }}
            >
                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="sr-only"
                    onChange={(e) => {
                        addFiles(e.target.files);
                        e.target.value = "";
                    }}
                />
                <span className="pointer-events-none text-base">
                    {files.length
                        ? `${files.length} photo${files.length > 1 ? "s" : ""} selected, add more`
                        : "Drop photos here"}
                </span>
                <span className="pointer-events-none font-mono text-xs uppercase tracking-widest opacity-55">
                    or click to browse · JPEG, PNG, WebP
                </span>
            </label>
            {files.map(({ file, name, preview }, i) => (
                <div key={preview} className="flex items-center gap-3 text-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={preview} alt="" className="size-12 shrink-0 rounded object-cover" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="truncate text-xs opacity-60">{file.name}</span>
                        <input
                            className={`${input} py-1 font-mono text-sm`}
                            value={name}
                            onChange={(e) =>
                                setFiles(files.map((f, j) => (j === i ? { ...f, name: e.target.value } : f)))
                            }
                        />
                    </div>
                    <button
                        type="button"
                        className="px-2 text-lg opacity-55 transition-opacity hover:opacity-100"
                        onClick={() => removeFile(i)}
                        aria-label={`Remove ${file.name}`}
                    >
                        ×
                    </button>
                </div>
            ))}
            <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={inGallery} onChange={(e) => setInGallery(e.target.checked)} />
                Show in the photography gallery (uncheck for blog-only images)
            </label>
            {inGallery && (
                <>
                    <input
                        className={input}
                        placeholder="Date, e.g. August 2026"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                    />
                    <input
                        className={input}
                        placeholder="Comment, e.g. Jotunheimen, Norway"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />
                    <input
                        className={input}
                        placeholder="Tags, comma separated: film, nature, 2026"
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                    />
                </>
            )}
            <button className={button} disabled={!files.length || status.kind === "busy"}>
                Upload photos
            </button>
            <StatusLine status={status} />
            {paths.length > 0 && (
                <ul className="font-mono text-sm opacity-70">
                    {paths.map((p) => (
                        <li key={p}>{p}</li>
                    ))}
                </ul>
            )}
        </form>
    );
}

interface PhotoInfo {
    name: string;
    date?: string;
    comment?: string;
    tags?: string[];
    inGallery: boolean;
}

function PhotoEditor() {
    const [photos, setPhotos] = useState<PhotoInfo[]>([]);
    const [name, setName] = useState("");
    const [date, setDate] = useState("");
    const [comment, setComment] = useState("");
    const [tags, setTags] = useState("");
    const [inGallery, setInGallery] = useState(true);
    const [status, setStatus] = useState<Status>({ kind: "idle" });

    useEffect(() => {
        api("/api/admin/image", { method: "GET" })
            .then((d) => setPhotos(d.photos))
            .catch((err) => setStatus({ kind: "error", text: err.message }));
    }, []);

    function select(value: string) {
        const photo = photos.find((p) => p.name === value);
        setName(value);
        setDate(photo?.date ?? "");
        setComment(photo?.comment ?? "");
        setTags(photo?.tags?.join(", ") ?? "");
        setInGallery(photo?.inGallery ?? true);
        setStatus({ kind: "idle" });
    }

    async function submit(e: FormEvent) {
        e.preventDefault();
        setStatus({ kind: "busy", text: "Committing…" });
        const updated = {
            name,
            date,
            comment,
            tags: tags
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean),
            inGallery,
        };
        try {
            const { url } = await api("/api/admin/image", { method: "PUT", body: JSON.stringify(updated) });
            setPhotos(photos.map((p) => (p.name === name ? updated : p)));
            setStatus({ kind: "done", text: `Updated ${name}. Live after the next deploy.`, url });
        } catch (err) {
            setStatus({ kind: "error", text: (err as Error).message });
        }
    }

    return (
        <form onSubmit={submit} className="flex flex-col gap-3">
            <select className={input} value={name} onChange={(e) => select(e.target.value)}>
                <option value="">Choose a photo…</option>
                {photos.map((p) => (
                    <option key={p.name} value={p.name}>
                        {p.name}
                        {p.comment ? ` — ${p.comment}` : ""}
                        {p.inGallery ? "" : " (not in gallery)"}
                    </option>
                ))}
            </select>
            {name && (
                <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={`/images/480/${name.replace(/\.\w+$/, ".webp")}`}
                        alt={name}
                        className="max-h-60 w-fit rounded"
                    />
                    <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={inGallery} onChange={(e) => setInGallery(e.target.checked)} />
                        Show in the photography gallery
                    </label>
                    {inGallery && (
                        <>
                            <input
                                className={input}
                                placeholder="Date, e.g. August 2026"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                required
                            />
                            <input
                                className={input}
                                placeholder="Comment"
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                            />
                            <input
                                className={input}
                                placeholder="Tags, comma separated"
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                            />
                        </>
                    )}
                    <button className={button} disabled={status.kind === "busy"}>
                        Save changes
                    </button>
                </>
            )}
            <StatusLine status={status} />
        </form>
    );
}

const VIEWS = {
    "new-post": { label: "New post", render: () => <BlogForm key="new" mode="new" /> },
    "edit-post": { label: "Edit post", render: () => <BlogForm key="edit" mode="edit" /> },
    "add-photos": { label: "Add photos", render: () => <PhotoForm /> },
    "edit-photo": { label: "Edit photo", render: () => <PhotoEditor /> },
};

export default function AdminPanel() {
    const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
    const [view, setView] = useState<keyof typeof VIEWS | null>(null);

    useEffect(() => {
        api("/api/admin/login", { method: "GET" })
            .then((d) => setLoggedIn(d.loggedIn))
            .catch(() => setLoggedIn(false));
    }, []);

    async function logout() {
        await api("/api/admin/login", { method: "DELETE" });
        setLoggedIn(false);
    }

    return (
        <div className="mt-3 flex max-w-prose flex-col gap-8 sm:mt-6">
            <div className="flex items-baseline justify-between">
                <h1 className="text-2xl/snug font-medium tracking-tight">Admin panel</h1>
                {loggedIn && (
                    <button className={button} onClick={logout}>
                        Log out
                    </button>
                )}
            </div>
            {loggedIn === false && <Login onLogin={() => setLoggedIn(true)} />}
            {loggedIn && (
                <>
                    <nav className="flex flex-wrap gap-3">
                        {Object.entries(VIEWS).map(([key, { label }]) => (
                            <button
                                key={key}
                                className={`${button} ${view === key ? "bg-foreground text-background" : ""}`}
                                onClick={() => setView(key as keyof typeof VIEWS)}
                            >
                                {label}
                            </button>
                        ))}
                    </nav>
                    {view && <Section title={VIEWS[view].label}>{VIEWS[view].render()}</Section>}
                </>
            )}
        </div>
    );
}
