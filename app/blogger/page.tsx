"use client";

import { useEffect, useState } from "react";

async function fetchBlogs(): Promise<number[]> {
    return new Promise((resolve) => resolve([]));
}

export default function Blogger() {
    const [articles, setArticles] = useState<number[]>([]);

    useEffect(() => {
        fetchBlogs().then((blogs) => {
            setArticles(blogs);
        });
    }, []);

    return (
        <div>
            Here are some thoughts I found worth sharing on the web:
            {articles.length ? (
                articles.map((article, i) => <p key={i}>{article}</p>)
            ) : (
                <p> No articles present</p>
            )}
        </div>
    );
}
