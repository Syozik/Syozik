import { fetchImagesInfo } from "../utils/server_utils";
import Gallery from "./gallery";

export default async function Photographer() {
    const imageInfo = await fetchImagesInfo();
    return (
        <div className="mt-3 sm:mt-6 flex w-full flex-col gap-8">
            <Gallery images={imageInfo}>
                <h1 className="max-w-prose text-2xl/snug font-medium tracking-tight">
                    Here you will find some of my favorite shots.
                </h1>
            </Gallery>
        </div>
    );
}
