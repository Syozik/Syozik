import type { Metadata } from "next";
import { Rubik, Geist_Mono } from "next/font/google";
import "highlight.js/styles/github-dark.css";
import "./globals.css";
import Header from "./components/header";

const rubik = Rubik({
    variable: "--font-rubik",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Syozik",
    description: "Personal website",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="en" className={`${rubik.variable} ${geistMono.variable} h-full antialiased`}>
            <body className="min-h-full flex flex-col">
                <Header />
                <main className="mx-auto w-full max-w-5xl">{children}</main>
            </body>
        </html>
    );
}
