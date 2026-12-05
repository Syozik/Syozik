import { checkPassword, isAdmin, sessionCookie } from "@/app/utils/admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
    return Response.json({ loggedIn: await isAdmin(request) });
}

export async function POST(request: Request) {
    const { password } = (await request.json()) as { password?: string };
    const token = await checkPassword(password ?? "");
    if (!token) {
        return Response.json({ error: "Wrong password" }, { status: 401 });
    }
    return Response.json({ loggedIn: true }, { headers: { "Set-Cookie": sessionCookie(token) } });
}

export async function DELETE() {
    return Response.json({ loggedIn: false }, { headers: { "Set-Cookie": sessionCookie("", 0) } });
}
