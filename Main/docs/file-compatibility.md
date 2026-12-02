# Beta file compatibility

All imports create or replace an explicitly reviewed draft; PDF/SVG imports create new designs. Files are parsed in the browser. Existing page and layer limits still apply.

- **PDF import:** up to 5 MB, choose 1–20 consecutive pages from documents up to 500 pages. Pages become flattened images, up to 1600 px on their longest side. Text, links, forms and vector objects do not become editable. Password-protected files are unsupported. Output images have an aggregate size budget.
- **SVG import:** up to 500 KB, sanitized allowlist only. Basic rectangles, ellipses and plain text can become editable objects. Supported complex artwork becomes one PNG image. Scripts, foreign objects, external resources and unsupported elements/attributes are rejected. Fonts may use system fallbacks; this is not a complete SVG editor.
- **XLSX:** choose one worksheet for the 20×8 grid. Values, literal text and supported formulas are preserved; other formulas show calculation errors. Styling, dates/number formats, charts and images are not retained. Oversized, merged, shared/array-formula and macro content is rejected. Export creates one worksheet; unsupported/error formulas are exported as literal text. Sorting explicitly converts formula results to values and can be undone.
- **PowerPoint export:** native plain text, basic shapes and simple photos; advanced effects/chart slices become transparent bitmap layers. Alternatively export each page as one image. Mixed page sizes are fitted to the first page's aspect ratio. Notes are excluded unless selected. Fonts and text wrapping may differ between readers. Video, audio and animations are not exported. PPTX import is not available.

Inspect important output in the intended reader before distribution. These adapters have automated structural/security fixtures; broad third-party reader fidelity certification remains outstanding.
