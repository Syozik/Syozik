import type { ComponentProps } from "react";
import photos from "../photos.json";

const PHOTOS: Record<string, { width: number; height: number; blurDataURL: string }> = photos;
// Pre-generated WebP widths, only for photos directly in /images/.
const PHOTO_WIDTHS = [480, 960, 1600];

function photoSrcSet(src: string, fullWidth: number) {
    const match = src.match(/^\/images\/([^/]+)\.\w+$/);
    if (!match) return undefined;
    return [
        ...PHOTO_WIDTHS.filter((w) => w < fullWidth).map((w) => `/images/${w}/${match[1]}.webp ${w}w`),
        `${src} ${fullWidth}w`,
    ].join(", ");
}

// Same blur-up placeholder as next/image: the tiny photo, smoothed with an SVG filter.
function blurStyle(blurDataURL: string, width: number, height: number) {
    const [w, h] = [400, Math.round((400 * height) / width)];
    const svg =
        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'>` +
        `<filter id='b' color-interpolation-filters='sRGB'><feGaussianBlur stdDeviation='20'/>` +
        `<feComponentTransfer><feFuncA type='discrete' tableValues='1 1'/></feComponentTransfer></filter>` +
        `<image width='100%' height='100%' preserveAspectRatio='none' filter='url(#b)' href='${blurDataURL}'/></svg>`;
    return {
        backgroundImage: `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
    };
}

export default function Image({ src, alt, style, ...props }: ComponentProps<"img"> & { src: string; alt: string }) {
    const photo = PHOTOS[src];
    if (!photo) {
        // eslint-disable-next-line @next/next/no-img-element
        return <img src={src} alt={alt} style={style} decoding="async" {...props} />;
    }
    const { width, height, blurDataURL } = photo;
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={src}
            srcSet={photoSrcSet(src, width)}
            width={width}
            height={height}
            alt={alt}
            decoding="async"
            style={{ ...blurStyle(blurDataURL, width, height), ...style }}
            {...props}
        />
    );
}
