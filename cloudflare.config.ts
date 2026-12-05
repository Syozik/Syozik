import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
    worker: defineWorker({
        name: "syozik",
        entrypoint: "vinext/server/fetch-handler",
        compatibilityDate: "2026-09-30",
        compatibilityFlags: ["nodejs_compat"],
        assets: { notFoundHandling: "none", runWorkerFirst: ["/_vinext/static-cache/*"] },
        domains: ["syozik.dev"],
        workersDev: true,
        previewUrls: true,
        observability: { issues: { enabled: true } },
        env: {
            ASSETS: bindings.assets(),
            IMAGES: bindings.images(),
            VINEXT_KV_CACHE: bindings.kv({ id: "a0322d16823c4a73b0796915d398fdd8" }),
            GITHUB_TOKEN: bindings.secret(),
            ADMIN_PASSWORD: bindings.secret(),
        },
    }),
});
