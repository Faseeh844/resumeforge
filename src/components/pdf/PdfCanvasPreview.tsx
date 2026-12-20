import { AlertTriangle, Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface PdfCanvasPreviewProps {
  blob: Blob;
  onPageCount?: (count: number) => void;
}

/**
 * Renders every page of the actual @react-pdf/renderer PDF blob onto crisp
 * high-DPI canvases using lazily-loaded pdfjs-dist.
 * Guarantees 100% pixel-identical multi-page preview across desktop, mobile, and webviews.
 */
export function PdfCanvasPreview({ blob, onPageCount }: PdfCanvasPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [renderedPages, setRenderedPages] = useState<number>(0);
  const [isRendering, setIsRendering] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    if (!container) return;

    setIsRendering(true);
    setError(null);

    const renderPdf = async () => {
      try {
        const pdfjsLib = await import('pdfjs-dist');
        const workerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;

        const data = new Uint8Array(await blob.arrayBuffer());
        if (cancelled) return;

        const loadingTask = pdfjsLib.getDocument({ data });
        const doc = await loadingTask.promise;
        if (cancelled) return;

        onPageCount?.(doc.numPages);
        setRenderedPages(doc.numPages);

        const fragment = document.createDocumentFragment();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssTargetWidth = Math.min(Math.max(container.clientWidth - 24, 300), 760);

        for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
          if (cancelled) return;

          const page = await doc.getPage(pageNum);
          const unscaled = page.getViewport({ scale: 1 });
          const displayScale = cssTargetWidth / unscaled.width;
          const renderViewport = page.getViewport({ scale: displayScale * dpr });

          const wrapper = document.createElement('div');
          wrapper.className = 'mx-auto w-full';
          wrapper.style.maxWidth = `${cssTargetWidth}px`;

          if (doc.numPages > 1) {
            const label = document.createElement('div');
            label.className =
              'mb-1.5 flex items-center justify-between px-1 text-[11px] font-semibold text-slate-500';
            label.textContent = `Page ${pageNum} of ${doc.numPages}`;
            wrapper.appendChild(label);
          }

          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(renderViewport.width);
          canvas.height = Math.ceil(renderViewport.height);
          canvas.style.width = '100%';
          canvas.style.height = 'auto';
          canvas.className =
            'block rounded-md bg-white shadow-xl ring-1 shadow-slate-900/10 ring-slate-200/90';

          const ctx = canvas.getContext('2d');
          if (!ctx) continue;

          await page.render({ canvasContext: ctx, canvas, viewport: renderViewport }).promise;
          wrapper.appendChild(canvas);
          fragment.appendChild(wrapper);
        }

        if (cancelled) return;
        container.innerHTML = '';
        container.appendChild(fragment);
        setIsRendering(false);
        await loadingTask.destroy();
      } catch (err) {
        if (cancelled) return;
        console.error('Canvas PDF preview failed:', err);
        setError('Could not render PDF pages inline. Use "Open PDF" or "Download" to inspect.');
        setIsRendering(false);
      }
    };

    void renderPdf();

    return () => {
      cancelled = true;
    };
  }, [blob, onPageCount]);

  if (error) {
    return (
      <div className="mx-auto max-w-sm rounded-2xl border border-rose-200 bg-white p-5 text-center shadow-xs">
        <AlertTriangle className="mx-auto mb-2 h-7 w-7 text-rose-500" />
        <p className="text-sm font-bold text-slate-900">Inline PDF Preview Unavailable</p>
        <p className="mt-1 text-xs text-slate-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {isRendering && renderedPages === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
          <p className="text-sm font-medium text-slate-700">Rendering exact PDF pages...</p>
        </div>
      ) : null}
      {isRendering && renderedPages > 0 ? (
        <div className="pointer-events-none fixed right-6 bottom-20 z-20 inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 px-3 py-1.5 text-[11px] font-medium text-white shadow-md backdrop-blur-xs lg:bottom-6">
          <Loader2 className="h-3 w-3 animate-spin" />
          Updating pages...
        </div>
      ) : null}
      <div
        ref={containerRef}
        className="flex flex-col items-center gap-6"
        aria-label="Exact multi-page PDF preview"
      />
    </div>
  );
}
