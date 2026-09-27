import { fetchSolution } from "@/app/utils/server_utils";
import { notFound } from "next/navigation";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const [month, day] = slug.split("-");
    const solution = await fetchSolution(month, day);
    if (!solution) {
        return notFound();
    }
    return (
        <div className="mt-3 w-full sm:mt-6">
            <code className="block overflow-x-auto whitespace-pre rounded-xl border border-foreground/10 bg-foreground/5 p-4 font-mono text-sm/relaxed">
                {solution}
            </code>
        </div>
    );
}
