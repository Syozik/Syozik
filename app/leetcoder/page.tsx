import { fetchSolutions } from "../utils/server_utils";
import Calendar from "./calendar";

export const revalidate = 600;

export default async function Leetcoder() {
    const availableSolutions = await fetchSolutions();
    return (
        <div className="mt-3 flex w-full flex-col gap-4 sm:mt-6">
            <h1 className="max-w-prose text-2xl/snug font-medium tracking-tight">
                I enjoy solving daily leetcode problems.
            </h1>
            <p className="max-w-prose text-base/relaxed">Hope posting the solutions here will help me be more consistent =)</p>
            <Calendar availableDays={availableSolutions} />
        </div>
    );
}
