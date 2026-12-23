# ToolSathi

**Your Everyday Tools, All in One Place.**

ToolSathi is a free, fast, responsive online utility platform that runs completely in the browser. PDFs, images, text, calculations, Nepali BS–AD date conversions, and NEB GPA calculations are processed locally on your device — no login, no paid APIs, and no file uploads to a server.

## Included Working Tools

1. **Image to PDF** (`/tools/image-to-pdf`) — Combine JPG, PNG, and WEBP images into a single PDF with reordering, page sizes (A4, Letter, Fit to Image), orientation, and margin controls.
2. **Merge PDF** (`/tools/merge-pdf`) — Reorder and merge multiple PDF files directly in your browser using `pdf-lib`.
3. **Image Compressor** (`/tools/image-compressor`) — Compress JPG, WEBP, and PNG images with live preview, size reduction breakdown, and output format conversion.
4. **Image Resizer** (`/tools/image-resizer`) — Resize images by custom dimensions or presets while preserving aspect ratio.
5. **Word Counter** (`/tools/word-counter`) — Live counts for words, characters, characters without spaces, sentences, paragraphs, reading time, and case converters.
6. **Nepali BS–AD Date Converter** (`/tools/nepali-date-converter`) — Bidirectional Bikram Sambat and Gregorian conversion using `nepali-date-converter` (BS 2000–2090 / AD 1943-04-14 to 2034-04-13).
7. **NEB GPA Calculator** (`/tools/gpa-calculator`) — Weighted GPA calculator with editable grade-point mapping and validation.
8. **Percentage Calculator** (`/tools/percentage-calculator`) — Calculate X% of Y, what percent X is of Y, and percentage increase or decrease.

## Local Development

```bash
npm install
npm run dev
```

The development server starts on `http://localhost:3000`.

## Production Build

```bash
npm run build
npm run preview
```

The production output is generated inside `dist/`.

## Deploying to Netlify

This repository includes `netlify.toml` and `public/_redirects` for single-page application (SPA) routing.

1. Push the project to GitHub.
2. In Netlify, choose **Add new site → Import an existing project**.
3. Use the build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Deploy!
