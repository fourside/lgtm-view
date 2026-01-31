# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LGTM View is a Cloudflare Workers application that serves as an image gallery for LGTM images stored in R2. Users can browse images and click to copy their URLs to the clipboard.

## Development Commands

```bash
npm run dev       # Start local development server (wrangler dev)
npm run deploy    # Deploy to Cloudflare Workers
npm run cf-typegen # Generate TypeScript types for Cloudflare bindings
```

## Tech Stack

- **Runtime**: Cloudflare Workers
- **Framework**: Hono (with JSX support for future use)
- **Storage**: Cloudflare R2 bucket
- **Language**: TypeScript (ESNext, strict mode)

## Architecture

Single-file application (`src/index.ts`) containing:

1. **API endpoint** (`GET /api/images`): Lists images from R2 bucket, filtering by image extensions and returning URLs with the configured base domain
2. **Main page** (`GET /`): Serves an inline HTML gallery with vanilla JavaScript that fetches from the API and provides click-to-copy functionality

## Environment Bindings

Defined in `wrangler.toml`:
- `IMAGES_BUCKET`: R2 bucket binding for image storage
- `IMAGES_BASE_URL`: Custom domain base URL for image links

## Type Generation

`npm run cf-typegen` generates `worker-configuration.d.ts` which includes:
- Project-specific binding types (`Env` interface) from `wrangler.toml`
- Cloudflare Workers runtime types (replaces `@cloudflare/workers-types`)

Run this command after modifying `wrangler.toml` to update types.
