import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
    /* config options here */
    pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
    images: {
        qualities: [75, 90],
    },
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
