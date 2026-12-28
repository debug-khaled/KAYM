import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { rm } from "node:fs/promises";
import { build as esbuild } from "esbuild";
import { transformSync } from "@swc/core";

const artifactDir = path.dirname(fileURLToPath(import.meta.url));

// SWC plugin — transforms TypeScript with full decorator + metadata support
const swcPlugin = {
  name: "swc-transform",
  setup(build) {
    build.onLoad({ filter: /\.(ts|tsx)$/ }, async (args) => {
      const source = await readFile(args.path, "utf8");
      try {
        const result = transformSync(source, {
          filename: args.path,
          jsc: {
            parser: {
              syntax: "typescript",
              decorators: true,
              tsx: args.path.endsWith(".tsx"),
            },
            transform: {
              legacyDecorator: true,
              decoratorMetadata: true,
            },
            target: "es2022",
          },
          module: { type: "es6" },
          sourceMaps: true,
        });
        return {
          contents: result.code,
          loader: "js",
        };
      } catch (err) {
        return { errors: [{ text: String(err) }] };
      }
    });
  },
};

async function buildAll() {
  const distDir = path.resolve(artifactDir, "dist");
  await rm(distDir, { recursive: true, force: true });

  await esbuild({
    entryPoints: [path.resolve(artifactDir, "src/main.ts")],
    platform: "node",
    bundle: true,
    format: "esm",
    outdir: distDir,
    outExtension: { ".js": ".mjs" },
    logLevel: "info",
    sourcemap: true,
    plugins: [swcPlugin],
    // NestJS is a CJS framework. When bundled into ESM it uses require() internally.
    // createRequire gives it a working require() in the ESM module context.
    banner: {
      js: `import { createRequire } from 'module';\nconst require = createRequire(import.meta.url);\n`,
    },
    external: [
      "*.node",
      // native / optional modules
      "sharp", "canvas", "bcrypt", "argon2", "fsevents", "re2",
      "pg-native", "better-sqlite3", "sqlite3", "oracledb",
      "mongodb-client-encryption",
      "bufferutil", "utf-8-validate",
      // cloud SDKs
      "@aws-sdk/*", "@azure/*", "@google-cloud/*", "@google/*",
      "googleapis", "firebase-admin",
      // heavy optional deps
      "onnxruntime-node", "@tensorflow/*",
      "@opentelemetry/*", "@sentry/profiling-node",
      "dd-trace", "dtrace-provider",
      // NestJS optional peer deps (microservices / websockets are not used)
      "@nestjs/microservices",
      "@nestjs/microservices/microservices-module",
      "@nestjs/websockets/socket-module",
    ],
  });

  console.log("✅ Build complete → dist/main.mjs");
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
