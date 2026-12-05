import type { Metadata } from "next";
import AdminPanel from "./admin_panel";

export const metadata: Metadata = {
    title: "Admin · Syozik",
    robots: { index: false, follow: false },
};

export default function Admin() {
    return <AdminPanel />;
}
