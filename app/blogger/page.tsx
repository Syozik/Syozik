import { fetchBlogs } from "../utils/server_utils";
import BlogsList from "./blogs_list";

export default async function Blogger() {
    let blogs = await fetchBlogs();
    blogs = blogs.filter((blog) => !blog.isHidden);
    blogs.sort((a, b) => {
        if (a.isPinned) {
            if (!b.isPinned) return -1;
        } else {
            if (b.isPinned) return 1;
        }
        if (a.date > b.date) return -1;
        else return 1;
    });

    return (
        <div className="mt-3 flex w-full flex-col gap-8 sm:mt-6">
            <h1 className="max-w-prose text-2xl/snug font-medium tracking-tight">
                Well, some writing.
            </h1>
            <BlogsList blogs={blogs} />
        </div>
    );
}
