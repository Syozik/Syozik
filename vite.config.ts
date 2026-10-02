import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { kvDataAdapter } from "@vinext/cloudflare/cache/kv-data-adapter";
import { staticAssetsAdapter } from "@vinext/cloudflare/cache/static-assets-adapter";
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer";
import { createHash } from "node:crypto";
import { patchCssModules } from "vite-css-modules";
import path from "node:path";

export default defineConfig({
    plugins: [
        patchCssModules({ exportMode: "default" }),
        // vinext auto-injects @mdx-js/rollup with plugins from next.config
        vinext({
            cache: { data: kvDataAdapter(), cdn: staticAssetsAdapter() },
            prerender: { routes: "*" },
            images: { optimizer: imagesOptimizer() },
        }),
        cloudflare({
            viteEnvironment: {
                name: "rsc",
                childEnvironments: ["ssr"],
            },
        }),
    ],
    css: {
        modules: {
            generateScopedName(name: string, filename: string) {
                const relativePath = path
                    .relative(import.meta.dirname, filename.replace(/\?.*$/, ""))
                    .replaceAll("\\", "/");
                return `_${name}_${createHash("sha256").update(relativePath).digest("hex").slice(0, 7)}`;
            },
        },
    },
});
