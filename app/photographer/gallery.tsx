"use client";

import { ReactNode, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { imagesInfo } from "../types";
import styles from "../style/photographer.module.css";
import { shuffle } from "../utils/shared_utils";
import { Grid, Single } from "../components/svgs";

const VISIBLE_TAGS = 5;
const VISIBLE_IMAGES_STEP = 5;
const ROW_HEIGHT = 240;
const PHOTO_WIDTHS = [480, 960, 1600];

function photoSrcSet(source: string, fullWidth: number) {
    const name = source.replace(/\.\w+$/, ".webp");
    return [
        ...PHOTO_WIDTHS.filter((w) => w < fullWidth).map((w) => `/images/${w}/${name} ${w}w`),
        `/images/${source} ${fullWidth}w`,
    ].join(", ");
}
const GAP = 8;

function blurStyle(blurDataURL: string | undefined, width: number, height: number) {
    if (!blurDataURL) return undefined;
    const [w, h] = [400, Math.round((400 * height) / width)];
    const svg =
        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'>` +
        `<filter id='b' color-interpolation-filters='sRGB'><feGaussianBlur stdDeviation='20'/>` +
        `<feComponentTransfer><feFuncA type='discrete' tableValues='1 1'/></feComponentTransfer></filter>` +
        `<image width='100%' height='100%' preserveAspectRatio='none' filter='url(#b)' href='${blurDataURL}'/></svg>`;
    return {
        backgroundImage: `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`,
        backgroundSize: "cover",
    };
}
const SERVER_ORDER: string[] = [];
const noSubscribe = () => () => {};
let pageLoadOrder: string[] | null = null;

function shuffledKeys(images: imagesInfo["images"]) {
    const order = Object.keys(images);
    shuffle(order);
    return order;
}

function buildRows(sources: string[], images: imagesInfo["images"], containerWidth: number) {
    const rows: string[][] = [[]];
    let rowWidth = -GAP;
    for (const source of sources) {
        rows[rows.length - 1].push(source);
        rowWidth += (images[source].width / images[source].height) * ROW_HEIGHT + GAP;
        if (rowWidth >= containerWidth) {
            rows.push([]);
            rowWidth = -GAP;
        }
    }
    return rows.filter((row) => row.length > 0);
}

export default function Gallery({ images, children }: { images: imagesInfo; children: ReactNode }) {
    const [layout, setLayout] = useState<string | null>(null);
    const [expanded, setExpanded] = useState<boolean>(false);
    const [activeTags, setActiveTags] = useState<string[]>([]);
    const [visibleImages, setVisibleImages] = useState<number>(VISIBLE_IMAGES_STEP);
    const [randomOrder, setRandomOrder] = useState<string[] | null>(null);
    const [containerWidth, setContainerWidth] = useState<number>(0);
    const [openSource, setOpenSource] = useState<string | null>(null);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const firstOrder = useSyncExternalStore(
        noSubscribe,
        () => (pageLoadOrder ??= shuffledKeys(images.images)),
        () => SERVER_ORDER,
    );
    const containerRef = useRef<HTMLElement>(null);

    useLayoutEffect(() => {
        const element = containerRef.current;
        if (!element) {
            return;
        }
        const observer = new ResizeObserver(([entry]) =>
            setContainerWidth(entry.contentRect.width),
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    const allTags = useMemo(
        () =>
            Object.keys(images.tags).sort(
                (a, b) => images.tags[b].length - images.tags[a].length || a.localeCompare(b),
            ),
        [images.tags],
    );

    const selectTag = (tag: string) => {
        setVisibleImages(VISIBLE_IMAGES_STEP);
        if (activeTags.includes(tag)) {
            setActiveTags(activeTags.filter((t) => t !== tag));
        } else {
            setActiveTags([...activeTags, tag]);
        }
    };

    const showRandomClick = () => {
        setRandomOrder(shuffledKeys(images.images));
        setActiveTags([]);
        setVisibleImages(VISIBLE_IMAGES_STEP);
    };

    if (!Object.keys(images.images).length) {
        return <p>No images at this time.</p>;
    }

    const ordered = [
        ...allTags.filter((tag) => activeTags.includes(tag)),
        ...allTags.filter((tag) => !activeTags.includes(tag)),
    ];
    const shownTags = expanded
        ? ordered
        : ordered.slice(0, Math.max(VISIBLE_TAGS, activeTags.length));
    const hidden = allTags.length - shownTags.length;

    const showRandom = activeTags.length === 0;
    const imageSources = showRandom
        ? (randomOrder ?? firstOrder).filter((source) => source in images.images)
        : Object.keys(images.images).filter((source) =>
              images.images[source].tags.some((tag) => activeTags.includes(tag)),
          );

    const activeLayout = layout ?? (containerWidth > 900 ? "grid" : "single");
    const opened = openSource ? images.images[openSource] : null;

    const openPhoto = (source: string) => {
        setOpenSource(source);
        dialogRef.current?.showModal();
    };
    const rows =
        activeLayout === "single"
            ? imageSources.map((source) => [source])
            : buildRows(imageSources, images.images, containerWidth);

    const shownRows: string[][] = [];
    let shownCount = 0;
    for (const row of rows) {
        if (shownCount >= visibleImages) {
            break;
        }
        shownRows.push(row);
        shownCount += row.length;
    }

    return (
        <>
            <div className="flex items-start justify-between gap-4">
                {children}
                <div role="group" aria-label="Layout" className={`${styles.tags} mt-1 shrink-0`}>
                    <button
                        type="button"
                        className={`${styles.shuffle} ${activeLayout === "single" ? styles.selected : ""}`}
                        aria-label="single layout"
                        title="single layout"
                        aria-pressed={activeLayout === "single"}
                        onClick={() => setLayout("single")}
                    >
                        <Single />
                    </button>
                    <button
                        type="button"
                        className={`${styles.shuffle} ${activeLayout === "grid" ? styles.selected : ""}`}
                        aria-label="grid layout"
                        title="grid layout"
                        aria-pressed={activeLayout === "grid"}
                        onClick={() => setLayout("grid")}
                    >
                        <Grid />
                    </button>
                </div>
            </div>
            <section ref={containerRef} className="flex flex-col gap-3">
                <p className={styles.label}>Filter by tags</p>
                <div className={styles.tags}>
                    {shownTags.map((tag) => (
                        <button
                            type="button"
                            key={tag}
                            className={`${styles.tag} ${activeTags.includes(tag) ? styles.selected : ""}`}
                            aria-pressed={activeTags.includes(tag)}
                            onClick={() => selectTag(tag)}
                        >
                            {tag}
                        </button>
                    ))}
                    {(expanded || hidden > 0) && (
                        <button
                            type="button"
                            className={styles.more}
                            onClick={() => setExpanded(!expanded)}
                        >
                            {expanded ? "show less" : `+${hidden} more`}
                        </button>
                    )}
                </div>
                <p className="flex flex-wrap items-center gap-2 text-base/relaxed">
                    Or get random photos:
                    <button
                        type="button"
                        className={`${styles.shuffle} ${showRandom ? styles.selected : ""}`}
                        aria-label="Show random photos"
                        aria-pressed={showRandom}
                        onClick={showRandomClick}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.8-1.1 2-1.7 3.3-1.7H22" />
                            <path d="m18 2 4 4-4 4" />
                            <path d="M2 6h1.9c1.2 0 2.4.6 3.1 1.5l1.3 1.7" />
                            <path d="M13.8 14.8l1.3 1.7c.7.9 1.9 1.5 3.1 1.5H22" />
                            <path d="m18 14 4 4-4 4" />
                        </svg>
                    </button>
                </p>
                <div
                    className={`${styles.gallery} ${activeLayout === "single" ? styles.single : ""}`}
                >
                    {shownRows.map((row, rowIndex) => (
                        <div key={row[0]} className={styles.row} style={{ gap: GAP }}>
                            {row.map((source) => {
                                const { width, height, comment, date, blurDataURL } =
                                    images.images[source];
                                return (
                                    <figure
                                        key={source}
                                        className={styles.photo}
                                        style={
                                            activeLayout === "grid"
                                                ? { flex: `0 1 ${(width / height) * ROW_HEIGHT}px` }
                                                : { maxWidth: `${(width / height) * 80}svh` }
                                        }
                                    >
                                        <button
                                            type="button"
                                            className={styles.open}
                                            aria-label={`Open ${comment || "photo"} full size`}
                                            onClick={() => openPhoto(source)}
                                        >
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={"/images/" + source}
                                                srcSet={photoSrcSet(source, width)}
                                                width={width}
                                                height={height}
                                                style={blurStyle(blurDataURL, width, height)}
                                                sizes={
                                                    activeLayout === "single"
                                                        ? "(max-width: 1024px) 100vw, 984px"
                                                        : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 480px"
                                                }
                                                alt={comment || "Photo"}
                                                decoding="async"
                                                loading={rowIndex === 0 ? "eager" : "lazy"}
                                                fetchPriority={rowIndex === 0 ? "high" : "auto"}
                                            />
                                        </button>
                                        {(comment || (activeLayout === "single" && date)) && (
                                            <figcaption className={styles.caption} title={comment}>
                                                {comment}
                                                {activeLayout === "single" && date && (
                                                    <span className={styles.date}>{date}</span>
                                                )}
                                            </figcaption>
                                        )}
                                    </figure>
                                );
                            })}
                        </div>
                    ))}
                </div>
                {shownCount < imageSources.length && (
                    <div className={styles.loadMore}>
                        <span className={styles.count}>
                            {shownCount} of {imageSources.length}
                        </span>
                        <button
                            type="button"
                            className={styles.loadMoreButton}
                            onClick={() => setVisibleImages(shownCount + VISIBLE_IMAGES_STEP)}
                        >
                            load more
                        </button>
                    </div>
                )}
            </section>
            <dialog
                ref={dialogRef}
                className={styles.lightbox}
                onClose={() => setOpenSource(null)}
                onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()}
            >
                {opened && (
                    <figure
                        className={styles.lightboxPhoto}
                        style={{ width: `min(95vw, ${(opened.width / opened.height) * 85}dvh)` }}
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={"/images/" + openSource}
                            srcSet={photoSrcSet(openSource!, opened.width)}
                            width={opened.width}
                            height={opened.height}
                            style={blurStyle(opened.blurDataURL, opened.width, opened.height)}
                            sizes="95vw"
                            decoding="async"
                            alt={opened.comment || "Photo"}
                        />
                        {(opened.comment || opened.date) && (
                            <figcaption className={styles.caption}>
                                {opened.comment}
                                {opened.date && <span className={styles.date}>{opened.date}</span>}
                            </figcaption>
                        )}
                    </figure>
                )}
                <button
                    type="button"
                    className={`${styles.shuffle} ${styles.close}`}
                    aria-label="Close"
                    onClick={() => dialogRef.current?.close()}
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                    >
                        <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                </button>
            </dialog>
        </>
    );
}
