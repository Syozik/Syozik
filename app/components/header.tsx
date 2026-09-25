"use client";

import Link from "next/link";
import styles from "../style/header.module.css";
import { useEffect, useState } from "react";

export default function Header() {
    const [isOpen, setIsOpen] = useState<boolean>(false);

    useEffect(() => {
        const closeHeader = (ev: Event) => {
            const target = ev.target as HTMLElement;
            if (isOpen && (!target.closest("header") || target.closest("a"))) {
                setIsOpen(false);
            }
        };
        document.addEventListener("click", closeHeader);
        return () => document.removeEventListener("click", closeHeader);
    }, [isOpen]);

    return (
        <header className={styles.header} data-open={isOpen}>
            <nav id="site-nav" className={styles.nav} inert={!isOpen}>
                <ul className={styles.list}>
                    <li>
                        <Link href="/">Home</Link>
                    </li>
                    <li>
                        <Link href="/leetcoder">Leetcode</Link>
                    </li>
                    <li>
                        <Link href="/photographer">Photography</Link>
                    </li>
                    <li>
                        <Link href="/blogger">Blog</Link>
                    </li>
                </ul>
            </nav>
            <button
                type="button"
                className={styles.toggle}
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                aria-controls="site-nav"
                aria-label={isOpen ? "Close navigation" : "Open navigation"}
            >
                <svg className={styles.chevron} viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" />
                </svg>
            </button>
        </header>
    );
}
