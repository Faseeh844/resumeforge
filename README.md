# ResumeForge — Open-Source ATS Resume Builder

A **100% client-side, zero-backend, no-login, mobile-friendly** resume builder engineered with a clean modular OOP TypeScript architecture. Export real, selectable-text ATS-friendly PDFs powered by `@react-pdf/renderer`, edit directly on the page, manage custom sections, and import existing PDF/DOCX/TXT/JSON resumes completely locally.

## Features
- **Privacy-First:** Everything stays in your browser's `localStorage`. Zero servers, accounts, or tracking.
- **True ATS-Friendly PDFs:** Lazy-loaded `@react-pdf/renderer` using standard PDF Type 1 fonts and real selectable text (no `html2canvas` or `window.print()`).
- **Direct Click-to-Edit Page:** Click any field directly on the US Letter preview sheet to edit inline with live two-way sync to the editor, `localStorage`, and PDF output.
- **Upload Existing Resumes:** Drag-and-drop or browse **PDF**, **DOCX**, **TXT**, **MD**, or **JSON** backups (or paste text). `pdfjs-dist` and `mammoth` load lazily only when needed.
- **Add, Remove & Custom Sections:** Remove or restore built-in sections without losing data, and create custom sections (*Certifications*, *Awards & Honors*, *Languages*, *Volunteer Experience*, *Publications*, or custom titles).
- **Mobile-First UX:** Bottom tab bar (**Edit / Style / Preview**), collapsible accordion cards, touch-friendly `@dnd-kit` drag reordering, and desktop split-screen editing.
- **2 Clean Templates:** **Classic** (strict serif ATS layout) and **Modern** (compact sans-serif with subtle accent headers).
- **Production Resilience:** Class-based React `ErrorBoundary` with one-click JSON backup export and safe reset recovery.

## OOP Architecture

```text
src/
  domain/                      # Core interfaces, constants, & domain classes
    types.ts
    constants.ts
    ResumeDocumentModel.ts     # Immutable CRUD, section order/visibility, queries
    ResumeFactory.ts           # Sample & empty resume factory
    ResumeNormalizer.ts        # Defensive schema validation & ID generator
  repositories/                # Persistence abstraction
    IResumeRepository.ts
    LocalStorageResumeRepository.ts
  extractors/                  # Strategy pattern for lazy file text extraction
    ITextExtractor.ts
    PdfTextExtractor.ts        # Lazy pdfjs-dist + coordinate line reconstruction
    DocxTextExtractor.ts       # Lazy mammoth extractor
    PlainTextExtractor.ts
    ExtractorRegistry.ts
  parsers/                     # Composable OOP resume text parsers
    ParserPatterns.ts
    PersonalInfoParser.ts
    SectionParsers.ts          # BaseSectionParser + concrete section parsers
    ResumeTextParser.ts        # Orchestrator
  services/                    # Application services
    FileService.ts             # Downloads, JSON export, URL/byte formatting
    PdfExportService.ts        # Lazy @react-pdf/renderer blob/download service
    ResumeImportService.ts     # Coordinates extraction, validation, & parsing
  store/
    useResumeStore.ts          # Thin Zustand store wired to domain & repository
  components/
    common/                    # ErrorBoundary, accessible FormFields
    layout/                    # Header, BottomNav, Toast
    editor/                    # Accordion forms, AddSectionCard, UploadResumeModal, StylePanel
    pdf/                       # ClassicTemplate, ModernTemplate, InlineFields, PdfPreview, ResumeSheetPreview
```

## Development

```bash
npm install
npm run dev
```

## Build & Typecheck

```bash
npm run typecheck
npm run build
npm run preview
```

## Hosting
ResumeForge builds to a pure static bundle in `dist/` with no backend or environment variables required. Deploy directly to **Vercel**, **Netlify**, or **Cloudflare Pages**. For GitHub Pages subpath hosting, configure `base` in `vite.config.ts`.

## License
[MIT](./LICENSE)
