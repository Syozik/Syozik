import type { MDXComponents } from "mdx/types";

export const components: MDXComponents = {
    h1: (props) => <h1 className="mt-10 mb-4 text-3xl/tight font-bold" {...props} />,
    h2: (props) => <h2 className="mt-8 mb-3 text-2xl/snug font-semibold" {...props} />,
    h3: (props) => <h3 className="mt-6 mb-2 text-xl/snug font-semibold" {...props} />,
    h4: (props) => <h4 className="mt-5 mb-2 text-lg/snug font-semibold" {...props} />,
    p: (props) => <p className="my-4 text-base/relaxed" {...props} />,
    a: (props) => (
        <a
            className="underline decoration-foreground/40 underline-offset-4 hover:decoration-foreground"
            {...props}
        />
    ),
    ul: (props) => <ul className="my-4 list-disc space-y-1 pl-6" {...props} />,
    ol: (props) => <ol className="my-4 list-decimal space-y-1 pl-6" {...props} />,
    li: (props) => <li className="text-base/relaxed" {...props} />,
    blockquote: (props) => (
        <blockquote className="my-4 border-l-2 border-foreground/20 pl-4 italic opacity-80" {...props} />
    ),
    hr: (props) => <hr className="my-8 border-foreground/15" {...props} />,
    code: (props) => (
        <code className="rounded bg-foreground/10 px-1 py-0.5 font-mono text-[0.9em]" {...props} />
    ),
    pre: (props) => (
        <pre
            className="my-4 overflow-x-auto rounded-lg bg-foreground/5 p-4 font-mono text-sm [&_code]:bg-transparent [&_code]:p-0"
            {...props}
        />
    ),
    table: (props) => (
        <div className="my-4 overflow-x-auto">
            <table className="w-full border-collapse text-sm" {...props} />
        </div>
    ),
    th: (props) => <th className="border-b border-foreground/20 px-3 py-2 text-left font-semibold" {...props} />,
    td: (props) => <td className="border-b border-foreground/10 px-3 py-2" {...props} />,
};

export function useMDXComponents(): MDXComponents {
    return components;
}
