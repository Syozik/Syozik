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
