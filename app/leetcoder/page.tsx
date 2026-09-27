"use server";
import { fetchSolutions } from "../utils/server_utils";
import { Month } from "./month";

export default async function Leetcoder() {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const months = [today];
    for (let i = 0; i < currentMonth - 3; i++) {
        months.push(new Date(currentYear, currentMonth - i, 0));
    }
    const availableSolutions = await fetchSolutions();
    return (
        <div className="mt-3 flex w-full flex-col gap-4 sm:mt-6">
            <h1 className="max-w-prose text-2xl/snug font-medium tracking-tight">
                I enjoy solving daily leetcode problems.
            </h1>
            <p className="max-w-prose text-base/relaxed">I hope posting the solutions here will help me be more consistent =)</p>
            <div className="mt-4 flex flex-wrap justify-center gap-4 sm:justify-start">
                {months.map((monthStartDate, index) => (
                    <Month
                        key={index}
                        startDate={monthStartDate}
                        availableSolutions={availableSolutions}
                    />
                ))}
            </div>
        </div>
    );
}
