// Writes web-sized copies of originals/ into public/images/
import { promises as fs } from "fs";
import sharp from "sharp";

const SOURCE = "originals";
const TARGET = "public/images";
const LONG_EDGE = 2560;
const WIDTHS = [480, 960, 1600];

const mtime = (file) =>
    fs.stat(file).then(
        (s) => s.mtimeMs,
        () => 0,
    );

for (const width of WIDTHS) {
    await fs.mkdir(`${TARGET}/${width}`, { recursive: true });
}

for (const file of await fs.readdir(SOURCE)) {
    if (!/\.(jpe?g|png|webp)$/i.test(file)) {
        continue;
    }
    const [from, to] = [`${SOURCE}/${file}`, `${TARGET}/${file}`];
    if ((await mtime(to)) <= (await mtime(from))) {
        await sharp(from)
            .rotate()
            .resize(LONG_EDGE, LONG_EDGE, { fit: "inside", withoutEnlargement: true })
            .jpeg({ quality: 92, chromaSubsampling: "4:4:4", mozjpeg: true })
            .toFile(to);
        console.log(
            `${file}: ${(await fs.stat(from)).size >> 20}MB -> ${(await fs.stat(to)).size >> 10}KB`,
        );
    }
    for (const width of WIDTHS) {
        const variant = `${TARGET}/${width}/${file.replace(/\.\w+$/, ".webp")}`;
        if ((await mtime(variant)) > (await mtime(to))) {
            continue;
        }
        await sharp(to)
            .resize({ width, withoutEnlargement: true })
            .webp({ quality: width > 1000 ? 85 : 78 })
            .toFile(variant);
    }
}

// Size and a tiny blur preview of every photo under public/, read by app/components/image.tsx.
const photos = {};
for (const file of (await fs.readdir("public", { recursive: true })).sort()) {
    // skips the generated width variants, they share the original's entry
    if (!/\.(jpe?g|png|webp)$/i.test(file) || /^images\/\d+\//.test(file)) {
        continue;
    }
    const path = `public/${file}`;
    const { width = 0, height = 0, orientation = 1 } = await sharp(path).metadata();
    const blur = await sharp(path).rotate().resize(10).webp({ quality: 70 }).toBuffer();
    photos[`/${file}`] = {
        ...(orientation >= 5 ? { width: height, height: width } : { width, height }),
        blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
    };
}
await fs.writeFile("app/photos.json", JSON.stringify(photos, null, 1) + "\n");
console.log(`app/photos.json: ${Object.keys(photos).length} photos`);
