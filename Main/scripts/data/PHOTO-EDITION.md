# Photo edition

250 distinct photographs selected from the [Lorem Picsum source index](https://picsum.photos/), which identifies the original photographer and Unsplash source. Each entry in `photo-edition-sources.json` retains the original source page, photographer, source dimensions and [Unsplash license](https://unsplash.com/license). Subjects and search labels were reviewed against local contact sheets.

Files are stored locally: 2,000 pixels on the long edge, with separate 400 × 400 WebP thumbnails. The editor only loads a full-size file after insertion. The photo chooser displays 20 results at a time, with search and categories; no third-party request is required to browse or insert bundled photos.

From `Main/`, run `node scripts/import-photo-edition.mjs` to restore the fixed selection and merge missing metadata. Existing catalog entries are preserved. Network access is needed only to restore missing source files. Run `node scripts/build-edition-previews.mjs` to regenerate the 500 editable-template preview images and visual contact sheets. Both scripts use the existing Sharp installation.

The new collection contains 20 themed briefs and 25 separately authored layout recipes. Each template opens into native text, shape and image elements. Original template IDs, recipes and source image selections remain available.
