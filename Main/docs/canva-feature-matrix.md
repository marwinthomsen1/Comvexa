# Canva versus Comvexa — capability and investment matrix

## Current audit — December 2, 2026

This section supersedes the historical Phase 5 status tables below. The user requested inspection of canva.com and implementation of missing capabilities. Public Canva sources were retrieved on December 2, 2026; Comvexa statuses below come from the current working tree, including existing uncommitted changes. A feature's presence in source does not establish full Canva parity or production readiness.

Canva's current [Visual Suite](https://www.canva.com/visual-suite/) covers Docs, Sheets, Whiteboards, Presentations, Websites, Code, Video, Print, Social, Photo Editor and Email. Its [feature directory](https://www.canva.com/features/) also documents data visualization, PDF editing, branding, planning, AI creation and app integrations. These are category-level findings; paid-plan entitlements and every individual account rollout were not tested. An already-open Canva editor was observed read-only, showing its editing tools and chart entry point. No Canva designs, assets or implementation were copied.

### Current Comvexa coverage

| Area | Current state | Evidence / remaining gap |
| --- | --- | --- |
| Design editor, presets and custom sizes | Implemented within existing bounds | `editor/document.js`, `features/editor/editor.js`; finite page, layer and image budgets |
| Templates and discovery | Implemented | `lib/templates/`, `features/templates/`; the earlier 32-template baseline below is obsolete |
| Text typography and effects | Implemented subset | `lib/typography/`, including local font catalog; rich text runs and arbitrary font uploads remain separate work |
| Curved/vertical text | Implemented subset | `typography/layout.js`, `editor/export.js`; earlier claims of complete absence are obsolete |
| Multiple selection, grouping, ordering and alignment | Implemented | `editor/selection.js`, `transform-session.js`; flat groups rather than nested vector containers |
| Shapes, stickers and photo frames | Implemented catalog | `lib/elements/`, `lib/creative/`; arbitrary Bézier editing remains absent |
| Drawing and stroke erasing | Implemented | `editor/drawing.js`, `features/editor/drawing-tools.js` |
| Gradients, textures, transparency and blend modes | Implemented subset | `editor/creative-properties.js`, `fills.js` |
| Photos, upload reuse and crop | Implemented | `creative/photo-assets.js`, `features/editor/photo-*`, `features/video/uploads-panel.js` |
| Nondestructive photo adjustments and effects | Implemented | `premium/photo-edits.js`, `editor/photo-style.js` |
| Background removal | Partial | `premium/features.js`: uniform edge-connected background removal; semantic subject extraction and object inpainting remain absent |
| Brand kits and styles | Implemented for account/local use | `premium/brand-kits.js`, `features/premium/brand-panel.js`; shared brand permissions remain absent |
| Bulk creation | Implemented, bounded | `premium/bulk.js`: 20 rows per batch; not a spreadsheet engine |
| Connected campaigns and individual overrides | Implemented | `lib/connected/`; preserve shared values, independent overrides and atomic local updates |
| Resize and design variations | Implemented deterministic subset | `editor/smart-create.js`; geometric fit and authored layout variations, not model-generated reflow |
| Multi-page artwork | Implemented | `editor/pages.js`: 20 pages, mixed page canvases, 100 elements/page and 500/project |
| PNG/JPG, page ZIP and PDF | Implemented subset | `editor/export.js`, `multipage-export.js`; PDF is raster RGB, without PDF/X, CMYK or bleed certification |
| SVG/PPTX and PDF import | Partial | Reviewed PDF page-image import, sanitized SVG import with basic editable primitives, and PPTX export; see file compatibility limits below |
| Persistent history, reviews and recovery | Implemented for current scope | `editor/revisions.js`, `reviews.js`, `library-backup.js`; local review is not authenticated shared approval |
| Account saving and conflict resolution | Implemented development integration | `lib/cloud/`, `/api/account-sync`; old local-only account descriptions below are obsolete |
| Shared teams, roles and live co-editing | Partial; optional shared boards implemented | Revision-based member-authorized boards with invitations, revocation and polling; hosted migration/setup required. General editor co-editing, presence and organizational roles remain absent |
| Video timeline and audio | Implemented subset | `lib/video/`, `features/video/`; bounded browser media workflow |
| Artwork animation | Implemented subset | `editor/motion.js`, `features/editor/animation-tools.js`; slideshow added below remains static |
| Video export | Browser-dependent subset | `lib/video/export.js`, `features/video/video-download.js`; inspect runtime codec availability, do not claim universal MP4 |
| Captions, transcription and voice generation | Partial; captions added | `lib/video/captions.js`: manual timed text, SRT import/export and burned-in playback/export. No automatic transcription or generated voice |
| Data charts | Added in this change | Bar, column, line, pie and donut; signed/zero Cartesian values, two-column CSV, retained dataset, native editable group and data updates |
| Editable tables | Added in this change | Native grouped cells with saved data, 2–8 rows, 1–4 columns, header styling and data replacement; not spreadsheet formulas or merged cells |
| QR codes | Added in this change | Locally generated static HTTP(S) links with a four-module quiet zone; no dynamic redirects, scan analytics or logos |
| Slideshow and speaker notes | Added in this change | Page presentation, autoplay, loop, slide navigation, saved entrance transitions, bounded notes, blank screen and fullscreen request |
| Flowing documents | Partial; writer added | `editor/flow-document.js`, `features/editor/document-writer.js`: saved block source, automatic A4/Letter pagination, headings, paragraphs, lists, editable page output and semantic HTML download. Inline rich text, embedded flow media, collaboration and Word import/export remain absent |
| Spreadsheet engine | Partial; workspace added | `editor/sheets.js`, `features/editor/spreadsheet.js`: bounded editable grid, formulas, ranges, CSV and source-backed table designs. Multiple sheets, sorting/filtering, XLSX and shared workbooks remain absent |
| Whiteboard engine | Partial; dedicated workspace added | Large 8000×6000 board, editable notes/shapes, linked connectors, pan/zoom, undo, backups and SVG; bounded, local and single-user |
| Responsive website builder and publishing | Partial; block authoring added | Website drafts, sections, local images, desktop/mobile preview and standalone responsive HTML export; hosting and custom domains remain absent |
| Email authoring and delivery | Partial; block authoring added | Email drafts with table/inline-style HTML export and preview; client compatibility certification, subscriber management and sending remain absent |
| AI writing, images, video and interactive code | Partial; optional AI text integration implemented | Server-held provider key, explicit tasks, editable output and daily quotas; setup required. AI image/video/voice/code remain absent |
| Content calendar and social publishing | Partial; planner added | Local account-scoped month/agenda planner, captions, design links, statuses and ICS export. Automatic scheduling, publishing and analytics remain absent |
| Apps, connectors and marketplace | Missing | Requires extension contracts, scoped authorization, isolation and asset provenance |
| Print ordering and fulfillment | Missing | Raster export is not manufacturing, shipping or print fulfillment |
| Enterprise controls | Missing | Team administration, SSO, audit logs and organizational controls are separate infrastructure work |

### Implemented increment and acceptance

Open **Elements → Charts**, or search for **data chart**. Add bar/column/line charts using an editable label/value table with Add row and Remove row controls. Spreadsheet CSV import is optional and collapsed by default. Use 2–12 rows; label and number validation runs before insertion. The saved transparent frame carries the validated dataset. Select the original group to update the chart, or ungroup to edit its native shapes and labels independently. An update rebuilds its group, replacing manual styling, while preserving its position, size and stacking order. Rotated charts must return to 0° before updating; hidden or locked chart members block replacement. Dense labels still need human layout review. Multi-series, pie/donut, scatter, live spreadsheet binding and chart-specific accessible export are not implemented.

Open **Design → Notes**, or search for **speaker notes** or **slideshow**. Notes save with their page and survive project backups, reordering, duplication and undo. Present uses a frozen artwork snapshot and the existing raster renderer; it does not alter the selected editing page. Arrow keys navigate, Home/End jump, B blanks, N toggles notes, Escape exits. Notes start hidden and are visible on the same screen when enabled; there is no separate audience window. Rendering is bounded to 1600 px per slide with object URLs released on navigation/exit. Video projects use the existing video preview. The slideshow does not play animations, media or slide transitions.

Validation: all **164 Node tests pass**, including 10 new chart/presentation tests; ESLint passes. Charts were also checked in the signed-in local browser: create a chart, replace its data with signed/zero values, change its type, wait for account-save confirmation, download PNG, and visually inspect the 1080 × 1080 exported result. A new test design named **Chart tools validation** remains in the account and its PNG was downloaded locally. The slideshow's browser visual check was blocked when the computer-use connection timed out; its interactive controls still need that check. The final production build, HTTP smoke checks and `git diff --check` also pass.

### Second implementation increment — tables, QR codes and captions

Canva documents [static and dynamic QR codes](https://www.canva.com/help/create-and-manage-qr-codes/) and [generated/editable video captions](https://www.canva.com/en_au/help/generate-edit-captions-on-videos/). The following original Comvexa implementations cover bounded subsets of those workflows, plus editable visual tables:

- **Elements → Tables**: edit cells in labeled row cards, add/remove rows and columns, toggle headings, choose colors, and insert or update a native grouped table. The table dataset survives saves, portable backups, clipboard copies and page duplication. Updating preserves its frame and stacking position while rebuilding cell styling. Overflowing text, layer-budget excess, locked/hidden layers and rotated replacements fail visibly. Limits: 8 rows, 4 columns, 200 characters/cell and the existing 100-layer page budget. There are no formulas, merged cells or independent column-width controls.
- **Elements → QR Codes**: enter a full website URL, generate a local preview, then insert an embedded PNG or replace a selected code. The QR encoder is pinned to `qrcode-generator` 2.0.4 (MIT). No entered URL is fetched or sent to a remote QR service. Codes use fixed black/white styling and preserve a four-module white border. QR payloads are normalized HTTP(S) URLs up to 1,024 characters; credential-bearing URLs are rejected. A replacement gets a separate image asset, preserving other copies. The image remains a normal editable image: cropping, distortion or filters can compromise scanning, so scan the final output before print. This is a static-link tool, without analytics or editable redirects.
- **Video → Captions**: type caption text and start/end times, add/remove entries, optionally import a small SRT file, apply the complete list, or download SRT. Up to 40 non-overlapping captions fit within the existing 60-second project limit. Captions are native timed text layers with an outline, displayed by the same renderer used for video export. Applying replaces previous caption layers and resets their styling; Undo restores the previous document. Locked, hidden or grouped captions block replacement. Shortening the video below a caption end is rejected. No audio is uploaded for transcription and no speech recognition service is connected.
- **Video preview fit**: constrain the composition and canvas to the actual available editor viewport. The browser check exposed bottom cropping in short editor windows; the full square frame and bottom caption now fit after the layout correction. The frame can be small when the timeline and editor controls consume most of the window; collapsing the timeline gives it more space.

Validation: **171 Node tests pass**, plus ESLint, the production build, HTTP smoke checks and whitespace validation. Seven new tests cover table save/copy/page/undo behavior, independent QR decoding using development-only `jsqr` 1.4.0, URL rejection, QR replacement isolation, SRT round trips, invalid/overlapping caption timing, caption persistence and discovery. Independent decoding covers query parameters, Unicode URLs and long links. The signed-in local browser verified table insertion and price replacement, QR preview/insertion, caption entry, playback at 0 seconds, disappearance at 10 seconds and reopening saved work. A new test design named **Creative tools validation** remains in the account. The original user design was preserved; this increment was not deployed.

`npm audit` also surfaced findings in existing development-tool dependencies (`eslint`/`minimatch` and `cross-spawn`). Neither new QR package is named in those findings. No unrelated automatic dependency upgrade was applied.

### Third implementation increment — flowing document writer

**Text → Documents → Start writing** opens a large writing workspace with a paginated preview. It supports heading and paragraph sections, bullet points, numbered items, explicit page breaks, section reordering/removal, A4/Letter paper, three system fonts, 10–18 pt body text, line spacing, margins and optional page numbers. Plain-text imports split blank-line paragraphs. Content wraps across pages automatically, with heading keep-with-next and basic widow/orphan handling. Generated page previews use the existing artwork renderer, so the preview follows the same text drawing path as image/PDF export.

The validated writing source is saved as `flowSource` with the native design; native output is editable text on ordinary pages. Reopen the writer to change the source and regenerate pages. Saving from another kind of design creates a new design by default. Existing writer documents can update in place or save a new copy. In-place updates replace all generated artwork; manual canvas edits, added images and page notes are not merged back into the writing source. A visible explanation precedes the update action, and editor Undo/history can restore the old design. A stale in-place update is rejected, preserving both versions through the save-copy option. Closing the writer retains the draft within the open editor session; unsaved writer drafts do not survive reload or navigation.

**Download text document** produces an escaped, semantic HTML file with headings, paragraphs and lists, suitable for opening in a browser and selecting its text. Browser print pagination may differ from the artwork pages; HTML does not include the generated artwork page-number labels. For the artwork layout, the editor's existing all-pages raster PDF export remains available. No Word/DOCX format, full semantic PDF, embedded flow images, inline bold/italic/link ranges, track changes, AI writing or live shared editing is claimed.

Bounds: 100 sections, 5,000 characters/section, 50,000 characters/document and 20 generated pages, alongside existing native document limits. Exceeding those limits fails explicitly instead of silently truncating text. Clipboard selections omit the full writing source so copying a paragraph does not carry unrelated source text.

Browser verification created **Document writer validation**, confirmed automatic two-page flow, visually inspected the second page, reopened the saved source, updated its heading and downloaded a local HTML file. The prior video/test design stayed separate. Five new Node tests cover content retention through pagination, page geometry, list numbering, manual breaks, settings, IndexedDB saves, portable backups, undo, clipboard isolation, safe HTML export and oversized/invalid inputs. Automated validation results are recorded in the task response. No deployment or external writing service was configured.

### Fourth implementation increment — spreadsheet workspace

**Sheets → Open spreadsheet** opens a spacious cell grid with a formula bar, active-cell address, calculated-result display and a design preview. It uses the existing Comvexa surface/background/foreground/border variables, muted labels, Lucide icon wrapper, rounded controls, soft purple accents and the same purple action gradient as the editor. The grid and formula bar stay wide; narrow screens stack the design controls below the grid. The right panel scrolls without shrinking the table preview. Desktop light-theme layout was visually checked in the browser; physical mobile and dark-theme visual checks remain outstanding.

The formula engine supports +, −, multiplication, division, powers, percentages, parentheses, unary signs, cell references (including absolute-reference syntax), rectangular ranges, SUM, AVERAGE, MIN, MAX and COUNT. It parses a bounded expression grammar and never evaluates user input as JavaScript. It reports circular references, out-of-sheet references, division by zero, invalid syntax, unknown functions, text arithmetic and numeric overflow per cell. Text and blanks are ignored in aggregate functions. Arithmetic uses JavaScript floating-point numbers; this is not full Excel compatibility or a financial/accounting engine.

Bounds: 20 rows, 8 columns and 200 characters/cell. Optional CSV imports are bounded to 64 KB and replace the current draft; CSV downloads contain calculated values and escape formula-like literal text for downstream spreadsheet readers. Multiple tabs, sorting/filtering, conditional formatting, merges, cell styling, XLSX import/export, external data and shared editing are not implemented.

Choose a From/To range of 2–8 rows and up to 4 columns to create an editable native table design. The first selected row becomes the header. The full validated spreadsheet source, including formulas and the selected range, saves with the generated design as `sheetSource` and can be reopened. Existing spreadsheet-generated designs can regenerate their artwork in place or save a copy. In-place updates replace manual artwork changes, with Undo available; stale updates fail with an explicit save-copy option. Spreadsheet drafts persist only within the open editor session until saved. Copying page selections omits unrelated spreadsheet source data.

Browser verification: changed B2 from 250 to 300, observed D2 recalculate to 600 and D5 to 1,620, cleared/reentered the range without crashing, saved **Spreadsheet validation**, reloaded the editor, reopened the saved formulas and inspected the corrected table preview. The previous document design stayed separate. Six new tests cover precedence, transitive formulas, ranges/functions, cycles/errors, CSV limits/escaping, source persistence, portable backups, undo, clipboard isolation and range limits. The complete suite reached 185 passing tests; final verification is recorded in the task response. No deployment or new service integration was configured.

### Fifth implementation increment — content planner

**Content Planner** in the workspace navigation opens `/dashboard/planner`. The planner offers month and agenda views, date/time, channel, caption, linked existing designs and manually maintained Draft/Ready/Published status. Users can edit entries, remove with session undo, filter by channel/status, and export all entries as calendar reminders. Dates use the device's local wall time; ICS exports use floating local times, not a promised cross-timezone publishing schedule. Input is bounded to 500 entries, 120-character titles and 2,200-character captions. Calendar text is escaped and Unicode lines fold at 75 UTF-8 octets.

Records are account-scoped in this browser only. They are not included in the existing cloud-sync or library-backup format. Saving rejects stale edits/removals detected against the current local record. This is not real-time collaboration, automatic social publishing, analytics, email delivery, or account authorization. No social or paid service was connected. Browser verification created a local **Planner validation** draft, confirmed it appeared in the calendar, and confirmed it survived reload. Four tests cover persistence, stale changes, validation, calendar escaping/Unicode/local-time output and month boundaries.

### Sixth implementation increment — whiteboards, website and email authoring

**Whiteboards** in the workspace navigation provides blank, brainstorm and process-flow starters on a bounded 8,000×6,000 workspace. Notes, cards and ellipses support editable text/colors/dimensions, pointer movement, arrow-key nudging, duplication and deletion. Directed connectors follow node geometry and cascade when a note is deleted. The workspace has pan, zoom, fit, an expanded editor, and bounded undo/redo. It opens expanded to keep the workspace usable. Save, save copy, portable JSON backup/import and SVG export are implemented; SVG export escapes text and uses only generated primitives. Overflowing text is trimmed in SVG while the full note remains in the source. Up to 20 local boards, 200 nodes and 300 connectors per board. This is not an infinite collaborative whiteboard; freehand drawing and nested boards are not part of this workspace.

**Websites & Email** provides website and email drafts with hero, text, image, button and divider sections; editable copy; section reordering/removal; three palettes; undo/redo; desktop/mobile iframe previews; save/copy; JSON backup/import; and standalone HTML downloads. Website HTML includes responsive CSS. Email HTML uses presentation tables and inline styles but is not certified across mail clients. PNG/JPEG/WebP images under 500 KB are embedded. Models reject script/link protocols and escape text/attributes. Preview runs in a sandboxed iframe with no scripts or parent-origin access. Bounds: 20 drafts, 30 sections/draft, 4,000 characters per text block. Hosting, custom domains, delivery, subscriber management, unsubscribe automation and analytics are absent.

Both collections use account-scoped browser storage; they are not yet part of account cloud sync or the existing design-library backup. Browser quota failures report errors. Explicit saves reject stale records rather than overwriting another tab; source imports open as unsaved copies. Leaving unsaved work prompts the user. Browser checks confirmed the whiteboard starters, expanded canvas, connected notes, inspector and saving edited content. The website/email visual verification was not completed after native browser automation timed out. Model tests cover starters, geometry, cascading deletion, persistence/conflicts, unsafe inputs, SVG escaping, responsive/table exports and embedded-image preservation. No external publishing, email, AI or collaboration service was configured.

### Seventh implementation increment — unified tools and online service flows

The workspace now has a single **Creative Tools** directory and a **Find a tool** dialog (Ctrl/⌘ K). Documents, Spreadsheets, Charts and Video create a fresh design and open the matching editor panel directly; existing designs are not modified. The sidebar keeps six main destinations, with other tools discoverable through the hub. Website/email authoring opens expanded, matching the whiteboard workspace and keeping the preview in view. All new screens use the landing-page surface, navy text, gradient headline and button variables.

Planner, whiteboards and website/email drafts now participate in account sync with strict source validation. A sync-settings race fix preserves edits made while a download is in flight and during interrupted-settings recovery. These remain collection-level conflict records; their individual portable backups remain available. The older design-only backup format is unchanged.

Server routes and UI flows now implement optional OpenAI text writing, own-address Resend test emails, revision-based shared whiteboards with invitations/revocation, and published website snapshots with unpublish. They require the reviewed beta-services SQL migration and service flags/credentials. The current environment has no AI or email credentials, and the migration has not been applied to its hosted database. Connections shows setup-needed; no provider results, sent emails, live collaboration or deployed public site are claimed. See [beta service setup](beta-services-setup.md) for exact prerequisites, bounds and acceptance.

Local database tests cover daily quotas, owner/member/anonymous access, invitation tokens, revocation, malformed board data, revision conflicts and public website ownership. Browser checks confirmed the tool directory, direct spreadsheet launch, quick search, setup-needed status, website draft saving/reopening, mobile preview and the final expanded editor layout. Live provider calls and hosted multi-account/publishing acceptance remain outstanding.

### Remaining scope requested by the user

The user explicitly requested all remaining Canva-style categories. These remain implementation tracks, not completed features: further whiteboard/diagram capabilities; optional AI writing/images/background tools; shared workspaces with roles and live editing; website hosting and email delivery; social authorization, background publishing and analytics; richer spreadsheet/chart formats; interoperable imports/exports; apps; print fulfillment and enterprise administration. Provider integrations require real service setup before use. The beta must not advertise these as working until implementation and acceptance are complete.

### Next implementation tracks

1. Finish presentation acceptance on desktop/mobile, then add transitions, caption tracks and interoperable exports with explicit format limits.
2. Build a flowing document model with editable blocks and paginated export; reuse existing brand and asset records.
3. Add a workbook model and multi-series chart bindings, then a board model with connectors and infinite-canvas navigation.
4. Implement authorized shared workspaces and roles before shared review or real-time editing; account synchronization alone must never grant shared access.
5. Add responsive web/email authoring and reviewable generated output before publishing/delivery integrations.
6. Add optional AI and external integrations with server-held credentials, bounded costs and clear data handling. No provider, subscription or deployment is configured by this increment.

Comvexa's existing connected-campaign workflow is the practical area to improve beyond basic feature matching: measure a shared price/photo update across formats, preserved overrides, export fidelity and recovery. No speed or superiority claim has been established. This increment does not complete all Canva functionality.

## Historical Phase 5 audit — November 12, 2026

Research date: November 12, 2026. Comvexa baseline: `74c1478` (Phase 5). Public documentation review, not a hands-on Canva plan audit. Canva entitlements, rollout, geography and terminology can change; confirm them before publishing competitive marketing. No private Canva content, code, templates or assets were accessed or copied.

**Status:** I = implemented locally; P = partial; N = not implemented. **Difficulty:** S = bounded UI/command work, M = multiple subsystems, L = schema/export/security work, XL = new product engine or distributed system. **Priority:** P0 = launch reliability blocker, P1 = core creative value after reliability, P2 = expansion, P3 = defer until demand/budget. **Cost:** L = mainly device CPU and maintenance, M = storage/bandwidth/operations, H = usage-dependent compute or sustained real-time infrastructure. These are engineering assessments, not vendor prices. Dependencies refer to [roadmap milestones](product-roadmap.md); row estimates must not be summed because implementation overlaps.

## Graphic design, assets and output

| Capability | Canva public documentation | Comvexa today and gap | Difficulty | Required dependency / ongoing cost | Priority / target |
| --- | --- | --- | --- | --- | --- |
| Templates and custom dimensions | Templates and dimension controls listed [C1]; multi-format projects [C2] | P: 32 editable templates, presets/custom canvas 64–4096 px; lacks catalog breadth | M | Designer/licensed imagery, template validation, catalog discovery / L | P1 M8 |
| Multi-page and mixed-format designs | Multi-format suite supported [C2] | N: one canvas/document; packages are separate linked documents, not pages | L | Schema v2, migrations, page navigation, aggregate limits / L–M | P1 M9 |
| Text formatting and effects | Shadow, outline, curve and other effects documented [C5] | P: whole-element font/size/weight/alignment/line height; no text runs, spacing/effects or curved text | L | Font metrics, text runs, preview/export parity / L | P1 M8; complex effects later |
| Custom fonts | Font uploads supported with compatibility restrictions [C6] | N: four allowlisted fonts, no font upload | M–L | Licensed font registry, validation, load/fallback/embedding rules / L–M | P1 curated fonts M8; uploads after review |
| Multi-selection, groups, layers and alignment | Group/layer/align documented [C7] | P: individual selection, order/lock and basic guides; no multi-select/group operations | M–L | Selection transactions, parent transforms, cycle rules / L | P1 M8 |
| Shapes, vector editing, masks/frames | Element library supports customizable graphics [C8]; this review does not establish full Bézier/path-authoring parity | P: rect/ellipse only; no path editor, masks or reusable frame system | L | Typed scene nodes, safe path representation, clipping and vector export / L | P1 basic frames M8; paths M10 |
| Gradients, shadows and effects | Text gradient/effect combinations documented, with export caveats [C5] | N for editable artwork effects; homepage gradients do not count | M–L | Validated fills/effect stack and adapter capability checks / L | P1 M8 |
| Transparency and blend modes | Transparent outputs documented [C9]; exact artistic blend-mode coverage not verified here | P: element opacity; no blend-mode model or transparent-background export | M | Compositing policy and alpha/export tests / L | P1 opacity/export refinements; blend modes M10 |
| Image upload, crop and replacement | Crop and adjustment tools documented [C4] | I/P: PNG/JPEG/WebP, transform/crop and shared replacement; no focal-point awareness | M | Better crop UI and geometric/focal metadata / L | P0 QA Phase 6; improvements M10 |
| Filters and adjustments | Brightness/contrast, filters and retouch tools documented [C4] | N: crop/opacity only; no nondestructive effects | M–L | Effect parameters, worker/renderer cache, memory tests / L | P1 M10 |
| Background and object removal | BG Remover and Magic Edit documented [C4] | N | L | Model/provider licensing, mask editing, cost/privacy review / M–H or device compute | P2 M10 pilot/M14 |
| PNG/JPG and high-resolution output | Raster outputs and quality controls documented [C9] | I/P: consistent PNG/JPG at document dimensions, no standard watermark; 4096 px max, no scaling/alpha control | M | Memory budgets, render presets, golden export tests / L | P0 fidelity Phase 6; options M8/M10 |
| PDF/SVG, print and PPTX output | PDF, SVG and presentation PPTX documented with limitations [C9] | N: raster images and editable native JSON only; no print certification | L–XL | Export adapters, fonts, color/bleed policy, external-reader QA / L–M | P1 PDF M9; SVG M10; PPTX separate M9 increment |
| Persistent version history | Review/restore older versions documented [C10] | P: bounded session undo/redo and revision conflict detection, no persisted restore UI | L | Snapshot/operation retention, storage quota and restore permissions / M | P1 recovery first; durable history M12 |
| Asset libraries and brand kits | Asset/brand categories documented [C1] | P: embedded per-document assets and campaign image sources; no library or brand-kit manager | L | Blob/object repository, indexing, permissions, license metadata / M | P1 M8/M11, shared teams M12 |

## Connected creation and beginner workflows

| Capability | Canva public documentation | Comvexa today and gap | Difficulty | Required dependency / ongoing cost | Priority / target |
| --- | --- | --- | --- | --- | --- |
| Bulk generation/data binding | Bulk Create accepts sheet, spreadsheet, app or manual data [C11]; autofill API exists [C12] | P: one campaign generates four editable formats, stable field bindings persist | L | More layout families, reusable mappings, batch snapshots / L–M | P1 M11 |
| Shared text/price/date/image update | Canva documents bulk/autofill and connected multi-format workflows [C2,C11,C12]; equivalent persistent cross-design override semantics not established in this review | I locally: atomic campaign update, live previews and saved artwork resolution | L | Indexed membership, version-pinned large fanout, documented source ownership / L–M | P0 reliability Phase 6; P1 M11 |
| Individual linked-field overrides | Exact equivalent retention/restoration behavior not verified; do not label Canva as lacking it | I: explicit override including empty text, restore/detach, badges excluded from exports | M | Preserve contract through every schema/export adapter / L | P0 regression Phase 6 |
| Smart resizing and image replacement | Magic Resize and bulk workflows documented [C3] | P: curated per-ratio generation, geometric shared crop adaptation and overflow warning; no arbitrary responsive reflow | L–XL | Layout constraints, text measurement, focal points, user review / L–H depending on AI | P1 M11 deterministic first; AI M14 |
| Cross-campaign branding/scheduling | Brand categories [C1]; exact cross-campaign dependency-graph behavior not verified | N: one campaign per design; no scheduled source changes or external connectors | L–XL | Graph/cycle semantics, authorization, queues, audit/rollback / M–H | P2 M11/M17 |
| Beginner/mobile creation | Canva documents desktop/mobile video and photo workflows [C4,C13] | P: responsive UI, phone emulation passed; physical creation/crop/multi-file flows need more QA | M | Physical devices, keyboard/screen-reader alternatives, user research / L plus QA | P0 Phase 6/7 |
| Free standard workflow | Free tier exists; entitlements vary [C1] | I locally: basic editing/templates/PNG/JPG without billing or watermark; cloud costs not yet incurred | M product/operations | Sustainable limits and service budget; no paywall work approved / L–M | Preserve throughout |

## Video, AI, documents, websites and teams

| Capability | Canva public documentation | Comvexa today and gap | Difficulty | Required dependency / ongoing cost | Priority / target |
| --- | --- | --- | --- | --- | --- |
| Video upload/timeline/trim/split/combine | Media-first timeline, clip arrangement, trim/split documented [C13] | N: static images only | XL | Media metadata/proxies, timeline, demux/decode, worker budgets / M–H | P2 M13 |
| Audio tracks and synchronization | Timeline audio volume/fades/trimming documented [C14] | N | L–XL | Shared clock, waveform/proxy cache, audio rendering / M–H | P2 M13 |
| Animated text/elements/transitions | Element timing and animation controls documented [C13] | N: UI animations are not artwork animations | L | Deterministic time evaluation and keyframe schema / L–M | P2 M13 motion increment |
| Arbitrary keyframe editing/subtitle depth | This review did not verify detailed keyframe-authoring or subtitle format coverage; not evidence of absence | N for both | L–XL | Keyframe interpolation, captions model, optional transcription review / M–H | P2 M13; verify competitor details before claims |
| MP4/GIF/multiple-ratio video exports | MP4/GIF formats documented [C9]; video suite [C13] | N | XL | Frame/audio rendering, muxing/codecs, progress/cancel, resource quotas / H if remote | P2 M13 |
| Text-to-design and AI writing | AI creation and broader suite tools documented [C1,C2] | N: deterministic templates are not AI | L | Optional gateway, evaluations, schema validation, quota reservation / H variable | P2 M14 |
| AI images and photo editing | Generate/edit/upscale and object/background tools documented [C4] | N | L | Provider/model/license/retention approval, budgets, asset provenance / H variable | P2 M14 |
| Brand-aware AI/campaign assistance | AI/suite capabilities documented [C2]; exact output behavior is plan/tool dependent | N: no model integration; existing package generator is non-AI | L–XL | M11 brand schema, gateway, editable output evaluation / H variable | P2 M14 |
| Presentations and notes | Presentations [C2], speaker notes and PDF notes [C15] | N: no pages, presenter mode or notes | L | Page model, slide templates, presenter view and export / L–M | P1 M9 |
| Documents/CVs/letters/printables | Visual Docs and print categories documented [C2] | P: static A4 raster preset can be composed manually; no document/CV builder | XL | Flowing rich text, pagination, semantic document model / L–M | P2 M15 |
| Responsive websites and landing pages | Website category documented [C2] | N: Comvexa's own homepage is not a user website builder | XL | Block model, responsive DOM, preview/hosting isolation / M–H | P3 M16 |
| Interactive invitations/catalogs | Interactive designs documented through Canva Code [C16]; specific invitation/catalog interactions not exhaustively verified | N: static template artwork only | L–XL | Safe interactive blocks, navigation/forms policies and publishing / M–H | P3 M16 |
| Shared workspaces/projects and comments | Team categories [C1]; real-time cursors/comments/tasks [C2] | N: browser-local campaign list is not a team workspace | XL | Approved auth, memberships, hosted RLS/Storage, server permissions / M–H | P2 M12 |
| Real-time collaboration | Explicitly documented [C2] | N: local cross-tab notifications plus conflicts only | XL | Operation protocol/CRDT, presence, durable log, revocation and offline replay / M–H | P2 M12 after identity |
| Shared templates/brand permissions | Brand templates and controls listed [C1] | N: built-in catalog only; no user template sharing or roles | L | Workspace ownership, brand/style records, permissions/audit / M | P2 M11/M12 |
| Wider suite: whiteboards/sheets/emails | Listed in Visual Suite [C2] | N; not in approved near-term scope | XL | Separate interaction/data models, security/QA and product demand / M–H | P3 reassess after core adoption |

## Source register and limits

All links below are official Canva pages, reviewed through public search/page retrieval on the research date. Availability is **documented**, not independently benchmarked. Sources establish category support; they do not prove Comvexa parity or proprietary implementation details. “Not verified” must never be rewritten as “Canva does not have it.” Pricing/plan assignments are intentionally not generalized across the matrix because rollout and account differences apply.

- [C1 — Plans and categories](https://www.canva.com/pricing/): design, brand, AI and team categories. No exact template-count comparison is needed for planning.
- [C2 — Visual Suite](https://www.canva.com/visual-suite/): mixed-format projects, suite categories and collaboration.
- [C3 — Visual Suite 2.0 announcement](https://www.canva.com/en_in/newsroom/news/canva-create-2025/): bulk workflows and Magic Resize. This is a dated announcement, not evidence of current plan entitlement by itself.
- [C4 — Photo editor](https://www.canva.com/help/image-editor/): crop, adjustments, filters and AI image tools.
- [C5 — Text effects](https://www.canva.com/en_gb/help/text-effects/): effects and gradient export caveats.
- [C6 — Font uploads](https://www.canva.com/en_au/help/upload-fonts/): custom-font workflow and compatibility limits.
- [C7 — Group, layer and align](https://www.canva.com/help/layer-group-align/).
- [C8 — Element library](https://www.canva.com/design-school/resources/using-and-editing-elements/).
- [C9 — Download formats](https://www.canva.com/help/download-file-types/): image, document and video output; capability and plan restrictions vary.
- [C10 — Version history](https://www.canva.com/help/version-history/).
- [C11 — Bulk Create](https://www.canva.com/en_in/help/bulk-create/).
- [C12 — Autofill API](https://www.canva.dev/docs/apps/rest-apis/reference/autofills/create-design-autofill-job/): developer capability, not a claim that every consumer plan exposes identical controls.
- [C13 — Create/edit videos](https://www.canva.com/en_au/help/creating-and-editing-videos/).
- [C14 — Audio editing](https://www.canva.com/help/trim-audio-and-adjust-volume/).
- [C15 — Notes](https://www.canva.com/help/download-notes/).
- [C16 — Interactive designs](https://www.canva.com/en_gb/help/canva-code/).

No claim is made that Canva lacks connected content, overrides, vector tools, keyframes or any other unverified feature. A later hands-on comparison should test equivalent tasks and plan entitlements before publishing superiority claims. Operating-cost/difficulty/priority columns are Comvexa planning judgments derived from the code review and proposed architecture, not statements from Canva.


### Eighth implementation increment — file compatibility and data workflows

**Creative Tools → Import files** reviews PDF or SVG before creating a new design. PDF pages are flattened images; basic SVG primitives can remain editable, with a sanitized image fallback for supported complex artwork. **Download → PowerPoint** exports native text/basic shapes/photos where possible, with bitmap fallback for advanced layers; speaker notes are opt-in. **Spreadsheets → Files** imports a chosen XLSX worksheet and exports XLSX. Data controls add multi-cell paste, row filtering, confirmed value sorting and draft undo/redo. Charts add pie/donut with saved data and nonnegative-total validation. Presentations add autoplay, looping, a slide navigator and saved entrance transitions, with reduced-motion support.

See [file compatibility](file-compatibility.md) for explicit budgets, supported content and fidelity limits. Automated acceptance: 218 Node tests pass, including archive limits, XML safety, spreadsheet round trips, literal formula handling, circular chart metadata, PPTX package contents/notes and presentation timing. Native browser acceptance confirmed PDF review, rendered preview and creation of a new saved design. External PowerPoint/Excel reader fidelity and the full import-format corpus remain outstanding. This increment does not establish full Canva parity.

### CC0 music increment

Audio now includes a self-hosted selection of 400 distinct HoliznaCC0 songs. The music browser supports search, editorial categories, one active preview, progressive results, individual source/license links and direct timeline insertion. Track pages were checked for their own CC0 declaration; provenance and audio hashes are retained. Existing clip/media limits and the ten-minute project ceiling still apply. This does not add beat synchronization, seamless looping, voice synthesis or a guarantee against third-party platform claims. See [music library documentation](music-library.md).
