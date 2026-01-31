import build from "@hono/vite-build/cloudflare-workers";
import devServer from "@hono/vite-dev-server";
import adapter from "@hono/vite-dev-server/cloudflare";
import honox from "honox/vite";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => {
  if (mode === "client") {
    return {
      build: {
        outDir: "dist/static",
        rollupOptions: {
          input: ["./app/client.ts"],
          output: {
            entryFileNames: "client.js",
            chunkFileNames: "assets/[name]-[hash].js",
            assetFileNames: "assets/[name]-[hash][extname]",
          },
        },
        emptyOutDir: false,
      },
    };
  }

  return {
    plugins: [
      honox(),
      devServer({
        adapter,
        entry: "app/server.ts",
      }),
      build(),
    ],
  };
});
