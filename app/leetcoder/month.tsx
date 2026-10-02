"use server";

import Link from "next/link";
import { formatDate } from "../utils/shared_utils";

const WEEKDAYS = [
    ["S", "Sunday"],
    ["S", "Saturday"],
    ["F", "Friday"],
    ["Th", "Thursday"],
    ["W", "Wednesday"],
    ["T", "Tuesday"],
    ["M", "Monday"],
] as const;

export async function Month({
    startDate,
    availableSolutions,
}: {
    startDate: Date;
    availableSolutions: Set<string>;
}) {
    const generateDays = () => {
        const days: [number | null, boolean][][] = [[]];
        const date = startDate;
        let day = startDate.getDate();
        const dayOfTheWeek = startDate.getDay();
        if (dayOfTheWeek > 0) {
            for (let i = 0; i < 7 - dayOfTheWeek; i++) {
                days[0].push([null, false]);
            }
        }
        while (day > 0) {
            if (days.at(-1)!.length === 7) {
                days.push([]);
            }
            date.setDate(day);
            days.at(-1)!.push([day, availableSolutions.has(formatDate(date))]);
            day--;
        }
        while (days.at(-1)!.length < 7) {
            days.at(-1)!.push([null, false]);
        }
        return days;
    };

    const month = startDate.toLocaleString("default", { month: "long" });
    const days = generateDays();
    return (
        <div className="inline-block rounded-xl border border-foreground/10 p-4">
            <table className="border-separate border-spacing-1">
                <caption className="mb-2 text-left text-xs uppercase tracking-[1.5px] opacity-55">
                    {month}
                </caption>
                <thead>
                    <tr>
                        {WEEKDAYS.map(([short, full]) => (
                            <th
                                key={full}
                                scope="col"
                                abbr={full}
                                className="h-6 w-8 pb-1 text-center align-bottom font-mono text-[0.65rem] font-normal uppercase tracking-wider opacity-40"
                            >
                                {short}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {days.map((week, i) => (
                        <tr key={i}>
                            {week.map(([day, hasSolution], j) => (
                                <td
                                    key={j}
                                    className={`size-8 rounded-md bg-foreground/5 text-center align-middle font-mono text-xs text-foreground/40 empty:bg-transparent [&.available]:font-semibold [&.available]:text-foreground [&.available]:transition-opacity [&.available]:hover:opacity-80 [&.available>a]:flex [&.available>a]:size-full [&.available>a]:items-center [&.available>a]:justify-center ${hasSolution ? "available" : ""}`}
                                >
                                    {hasSolution ? (
                                        <Link href={`/leetcoder/${month}-${day}`} prefetch={false}>
                                            {day}
                                        </Link>
                                    ) : (
                                        day
                                    )}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
