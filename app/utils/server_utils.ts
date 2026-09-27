import "server-only";

import { promises as fs } from "fs";
import sharp from "sharp";
import { Blog, imagesInfo } from "../types";
import { formatDate } from "./shared_utils";
import { Octokit } from "octokit";

async function readDimensions(file: string) {
    const {
        width = 0,
        height = 0,
        orientation,
    } = await sharp(process.cwd() + "/public/images/" + file).metadata();
    return orientation && orientation >= 5 ? { width: height, height: width } : { width, height };
}

export async function fetchImagesInfo(): Promise<imagesInfo> {
    let description;
    try {
        description = await fs.readFile(process.cwd() + "/public/images/description.json", "utf8");
    } catch {
        return { images: {}, tags: {} };
    }
    const images: imagesInfo["images"] = {};
    for (const [src, info] of Object.entries(JSON.parse(description))) {
        try {
            images[src] = {
                ...(info as imagesInfo["images"][string]),
                ...(await readDimensions(src)),
            };
        } catch {
            console.warn(`File ${src} is missing.`);
        }
    }
    const sources = Object.keys(images);
    const tags: Record<string, string[]> = {};
    for (const src of sources) {
        for (const tag of images[src].tags) {
            if (!(tag in tags)) {
                tags[tag] = [];
            }
            tags[tag].push(src);
        }
    }
    return { images, tags };
}

export async function fetchBlogs(): Promise<Blog[]> {
    const blogFiles = await fs.readdir(process.cwd() + "/blogs");
    const blogs: Blog[] = [];
    for (const blogFile of blogFiles) {
        try {
            const { metadata } = await import(`@/blogs/${blogFile}`);
            if (!metadata) throw new Error(`No metadata in file: ${blogFile}`);
            const blog = {
                source: blogFile,
                title: metadata.title,
                date: new Date(metadata.date),
                isPinned: !!metadata.isPinned,
            };
            blogs.push(blog);
        } catch (error) {
            console.log(error);
        }
    }
    return blogs;
}

const octokit = new Octokit({
    auth: process.env.GITHUB_TOKEN,
});

export async function fetchSolutions(): Promise<Set<string>> {
    const solutions: Set<string> = new Set();
    try {
        const response = await octokit.request("GET /repos/syozik/leetcode-daily/contents/2026");

        for (const month of response.data) {
            const files = await octokit.request(
                `GET /repos/syozik/leetcode-daily/contents/2026/${month.name}`,
            );
            for (const file of files.data) {
                const day = file.name.split("_")[0];
                const date = new Date(`2026 ${month.name} ${day}`);
                solutions.add(formatDate(date));
            }
        }
    } catch {
        return solutions;
    }
    return solutions;
}

export async function fetchSolution(month: string, day: string): Promise<string | undefined> {
    if (day.length === 1) {
        day = `0${day}`;
    }
    let monthNumber: string | number = new Date(`2026 ${month} 1`).getMonth() + 1;
    if (monthNumber < 10) {
        monthNumber = `0${monthNumber}`;
    }
    try {
        const response = await octokit.request(
            `GET /repos/syozik/leetcode-daily/contents/2026/${month}/${day}_${monthNumber}.py`,
        );
        if (response.status !== 200) {
            return undefined;
        }
        return Buffer.from(response.data.content, "base64").toString("utf-8");
    } catch {
        return undefined;
    }
}
