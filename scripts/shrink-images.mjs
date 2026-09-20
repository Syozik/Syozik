// Writes web-sized copies of originals/ into public/images/, skipping ones that are already up to date.
import { promises as fs } from "fs";
import sharp from "sharp";

const SOURCE = "originals";
const TARGET = "public/images";
const LONG_EDGE = 2560;

const mtime = (file) => fs.stat(file).then((s) => s.mtimeMs, () => 0);

for (const file of await fs.readdir(SOURCE)) {
    if (!/\.(jpe?g|png|webp)$/i.test(file)) {
        continue;
    }
    const [from, to] = [`${SOURCE}/${file}`, `${TARGET}/${file}`];
    if ((await mtime(to)) > (await mtime(from))) {
        continue;
    }
    await sharp(from)
        .rotate() // bake in EXIF orientation
        .resize(LONG_EDGE, LONG_EDGE, { fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 92, chromaSubsampling: "4:4:4", mozjpeg: true })
        .toFile(to);
    console.log(`${file}: ${(await fs.stat(from)).size >> 20}MB -> ${(await fs.stat(to)).size >> 10}KB`);
}
