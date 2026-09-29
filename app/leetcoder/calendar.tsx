import { Month } from "./month";

export default function Calendar({ availableDays }: { availableDays: Set<string> }) {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const months = [today];
    for (let i = 0; i < currentMonth - 3; i++) {
        months.push(new Date(currentYear, currentMonth - i, 0));
    }
    return (
        <div className="mt-4 flex flex-wrap justify-center gap-4 sm:justify-start">
            {months.map((monthStartDate, index) => (
                <Month key={index} startDate={monthStartDate} availableSolutions={availableDays} />
            ))}
        </div>
    );
}
