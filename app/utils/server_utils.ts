import "server-only";
import { promises as fs } from "fs";
import sharp from "sharp";
import { imagesInfo } from "../types";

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
