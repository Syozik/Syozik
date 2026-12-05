const LONG_EDGE = 2560;
const WIDTHS = [480, 960, 1600];

export interface ProcessedImage {
    name: string;
    width: number;
    height: number;
    blurDataURL: string;
    files: Record<string, Blob>;
}

function encode(bitmap: ImageBitmap, width: number, type: string, quality: number): Promise<Blob> {
    const height = Math.round((bitmap.height * width) / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, width, height);
    return new Promise((resolve, reject) =>
        canvas.toBlob(
            (blob) =>
                blob && blob.type === type
                    ? resolve(blob)
                    : reject(new Error(`This browser can't encode ${type}, try Chrome or Firefox`)),
            type,
            quality,
        ),
    );
}

function toDataURL(blob: Blob): Promise<string> {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
    });
}

export function fileNameFor(file: File): string {
    const base = file.name.replace(/\.\w+$/, "").replace(/[^\w-]+/g, "_");
    return `${base || "photo"}.jpg`;
}

export async function processImage(file: File, name: string): Promise<ProcessedImage> {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, LONG_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const files: Record<string, Blob> = { [name]: await encode(bitmap, width, "image/jpeg", 0.92) };
    for (const w of WIDTHS) {
        files[`${name}@${w}`] = await encode(bitmap, Math.min(w, width), "image/webp", w > 1000 ? 0.85 : 0.78);
    }
    const blurDataURL = await toDataURL(await encode(bitmap, 10, "image/webp", 0.7));
    bitmap.close();
    return { name, width, height, blurDataURL, files };
}
