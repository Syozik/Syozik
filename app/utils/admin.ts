import "server-only";

import { Octokit } from "octokit";

const OWNER = "Syozik";
const REPO = "Syozik";
const BRANCH = process.env.ADMIN_BRANCH || "master";
const COOKIE = "admin_session";

async function sessionToken(): Promise<string | null> {
    const password = process.env.ADMIN_PASSWORD;
    if (!password) return null;
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
        "raw",
        enc.encode(password),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
    );
    const sig = await crypto.subtle.sign("HMAC", key, enc.encode("syozik-admin-session"));
    return Buffer.from(sig).toString("hex");
}

export async function checkPassword(password: string): Promise<string | null> {
    return password && password === process.env.ADMIN_PASSWORD ? sessionToken() : null;
}

export function sessionCookie(token: string, maxAge = 60 * 60 * 24 * 30): string {
    return `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}

export async function isAdmin(request: Request): Promise<boolean> {
    const token = await sessionToken();
    if (!token) return false;
    const cookie = request.headers.get("cookie") ?? "";
    return cookie.split(/;\s*/).includes(`${COOKIE}=${token}`);
}

export const unauthorized = () => Response.json({ error: "Not logged in" }, { status: 401 });

function octokit() {
    return new Octokit({ auth: process.env.GITHUB_TOKEN });
}

export async function readRepoFile(path: string): Promise<string | null> {
    try {
        const { data } = await octokit().rest.repos.getContent({
            owner: OWNER,
            repo: REPO,
            path,
            ref: BRANCH,
            mediaType: { format: "raw" },
        });
        return data as unknown as string;
    } catch (e) {
        if ((e as { status?: number }).status === 404) return null;
        throw e;
    }
}

export async function commitFiles(
    files: { path: string; content: string | Uint8Array }[],
    message: string,
): Promise<string> {
    const gh = octokit().rest.git;
    const repo = { owner: OWNER, repo: REPO };
    const { data: ref } = await gh.getRef({ ...repo, ref: `heads/${BRANCH}` });
    const { data: parent } = await gh.getCommit({ ...repo, commit_sha: ref.object.sha });

    const tree = await Promise.all(
        files.map(async ({ path, content }) => {
            const { data: blob } = await gh.createBlob({
                ...repo,
                content: Buffer.from(content).toString("base64"),
                encoding: "base64",
            });
            return { path, mode: "100644" as const, type: "blob" as const, sha: blob.sha };
        }),
    );
    const { data: newTree } = await gh.createTree({ ...repo, base_tree: parent.tree.sha, tree });
    const { data: commit } = await gh.createCommit({
        ...repo,
        message,
        tree: newTree.sha,
        parents: [parent.sha],
    });
    await gh.updateRef({ ...repo, ref: `heads/${BRANCH}`, sha: commit.sha });
    return commit.html_url;
}

export async function listRepoDir(path: string): Promise<string[]> {
    const { data } = await octokit().rest.repos.getContent({ owner: OWNER, repo: REPO, path, ref: BRANCH });
    return Array.isArray(data) ? data.map((entry) => entry.name) : [];
}
