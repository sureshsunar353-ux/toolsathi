import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Download,
  FileText,
  GripVertical,
  Loader2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { FileDropZone } from '../components/FileDropZone';
import { useLanguage } from '../context/LanguageContext';
import {
  formatBytes,
  isSupportedImageFile,
  loadImageElement,
  MAX_IMAGE_FILE_SIZE_BYTES,
  triggerDownload,
} from '../utils/format';

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
  width: number;
  height: number;
}

type PageSizeOption = 'a4' | 'letter' | 'fit';
type OrientationOption = 'portrait' | 'landscape';
type MarginOption = 0 | 24 | 48;

const PAGE_DIMENSIONS: Record<'a4' | 'letter', [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

async function convertWebpToPngBytes(file: File): Promise<Uint8Array> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(url);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize canvas context.');
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('Could not convert WEBP image for PDF embedding.');
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function ImageToPdfTool() {
  const { t, fmt } = useLanguage();
  const s = t.toolUI.imageToPdf;

  const [items, setItems] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>('a4');
  const [orientation, setOrientation] = useState<OrientationOption>('portrait');
  const [margin, setMargin] = useState<MarginOption>(24);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfResult, setPdfResult] = useState<{ blob: Blob; pageCount: number; filename: string } | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const urlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setPdfResult(null);
    const rejected: string[] = [];
    const additions: ImageItem[] = [];

    for (const file of files) {
      if (!isSupportedImageFile(file)) {
        rejected.push(`${file.name} (${s.errUnsupported})`);
        continue;
      }
      if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
        rejected.push(`${file.name} (${s.errTooLarge})`);
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      try {
        const img = await loadImageElement(previewUrl);
        urlsRef.current.add(previewUrl);
        additions.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          previewUrl,
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
        });
      } catch {
        URL.revokeObjectURL(previewUrl);
        rejected.push(`${file.name} (${s.errDecode})`);
      }
    }

    if (additions.length > 0) {
      setItems((prev) => [...prev, ...additions]);
    }
    if (rejected.length > 0) {
      setError(fmt(s.errSkipped, { count: rejected.length, details: rejected.join('; ') }));
    }
  };

  const removeItem = (id: string) => {
    setPdfResult(null);
    setItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        urlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    setPdfResult(null);
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
  };

  const handleDragStart = (index: number) => setDragIndex(index);
  const handleDropOnItem = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === targetIndex) return;
    moveItem(dragIndex, targetIndex);
    setDragIndex(null);
  };

  const handleReset = () => {
    items.forEach((item) => {
      URL.revokeObjectURL(item.previewUrl);
      urlsRef.current.delete(item.previewUrl);
    });
    setItems([]);
    setPdfResult(null);
    setError(null);
  };

  const handleConvert = async () => {
    if (items.length === 0) {
      setError(s.errNoImages);
      return;
    }

    setProcessing(true);
    setError(null);
    setPdfResult(null);

    try {
      const pdfDoc = await PDFDocument.create();

      for (const item of items) {
        const mime = item.file.type.toLowerCase();
        const nameLower = item.file.name.toLowerCase();
        const isJpeg = mime === 'image/jpeg' || nameLower.endsWith('.jpg') || nameLower.endsWith('.jpeg');
        const isPng = mime === 'image/png' || nameLower.endsWith('.png');

        let embedded;
        if (isJpeg) {
          const bytes = new Uint8Array(await item.file.arrayBuffer());
          embedded = await pdfDoc.embedJpg(bytes);
        } else if (isPng) {
          const bytes = new Uint8Array(await item.file.arrayBuffer());
          embedded = await pdfDoc.embedPng(bytes);
        } else {
          const pngBytes = await convertWebpToPngBytes(item.file);
          embedded = await pdfDoc.embedPng(pngBytes);
        }

        const imgW = embedded.width;
        const imgH = embedded.height;

        if (pageSize === 'fit') {
          const page = pdfDoc.addPage([imgW + margin * 2, imgH + margin * 2]);
          page.drawImage(embedded, { x: margin, y: margin, width: imgW, height: imgH });
        } else {
          const [baseW, baseH] = PAGE_DIMENSIONS[pageSize];
          const pageW = orientation === 'portrait' ? baseW : baseH;
          const pageH = orientation === 'portrait' ? baseH : baseW;
          const maxW = Math.max(10, pageW - margin * 2);
          const maxH = Math.max(10, pageH - margin * 2);
          const scale = Math.min(maxW / imgW, maxH / imgH);
          const drawW = imgW * scale;
          const drawH = imgH * scale;
          const x = (pageW - drawW) / 2;
          const y = (pageH - drawH) / 2;
          const page = pdfDoc.addPage([pageW, pageH]);
          page.drawImage(embedded, { x, y, width: drawW, height: drawH });
        }
      }

      const pdfBytes = await pdfDoc.save();
      const arrayBuffer = pdfBytes.buffer.slice(
        pdfBytes.byteOffset,
        pdfBytes.byteOffset + pdfBytes.byteLength,
      ) as ArrayBuffer;
      const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
      const filename = `toolsathi-images-${items.length}-pages.pdf`;
      setPdfResult({ blob, pageCount: items.length, filename });
    } catch {
      setError(s.errBuild);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropZone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple
        onFilesSelected={handleFilesSelected}
        title={s.dropTitle}
        hint={s.dropHint}
        disabled={processing}
      />

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl p-4 bg-[#FFF1F2] dark:bg-[#351A22] border border-[#FECDD3] dark:border-[#63293A] text-sm text-[#9F1239] dark:text-[#FDA4AF]"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {items.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#ECEDF7] dark:border-[#24273C]">
            <div>
              <label htmlFor="pdf-page-size" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2">
                {s.pageSize}
              </label>
              <select
                id="pdf-page-size"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(e.target.value as PageSizeOption);
                  setPdfResult(null);
                }}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-[#141624] border border-[#DDE0F2] dark:border-[#2C304A] text-[#14162B] dark:text-[#F3F4FC]"
              >
                <option value="a4">{s.a4}</option>
                <option value="letter">{s.letter}</option>
                <option value="fit">{s.fit}</option>
              </select>
            </div>

            <div>
              <label htmlFor="pdf-orientation" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2">
                {s.orientation}
              </label>
              <select
                id="pdf-orientation"
                value={orientation}
                disabled={pageSize === 'fit'}
                onChange={(e) => {
                  setOrientation(e.target.value as OrientationOption);
                  setPdfResult(null);
                }}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-[#141624] border border-[#DDE0F2] dark:border-[#2C304A] text-[#14162B] dark:text-[#F3F4FC] disabled:opacity-50"
              >
                <option value="portrait">{s.portrait}</option>
                <option value="landscape">{s.landscape}</option>
              </select>
            </div>

            <div>
              <label htmlFor="pdf-margin" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2">
                {s.margin}
              </label>
              <select
                id="pdf-margin"
                value={margin}
                onChange={(e) => {
                  setMargin(Number(e.target.value) as MarginOption);
                  setPdfResult(null);
                }}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-[#141624] border border-[#DDE0F2] dark:border-[#2C304A] text-[#14162B] dark:text-[#F3F4FC]"
              >
                <option value={0}>{s.noMargin}</option>
                <option value={24}>{s.smallMargin}</option>
                <option value={48}>{s.largeMargin}</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <p className="text-sm font-semibold text-[#14162B] dark:text-[#F3F4FC] tabular-nums">
                {fmt(s.readyLabel, {
                  count: items.length,
                  unit: items.length === 1 ? t.common.image : t.common.images,
                })}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6180] dark:text-[#9CA1C0] hover:text-[#E14863] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.common.clearAll}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => handleDragStart(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDropOnItem(e, idx)}
                  className={`flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-[#141624] border transition-colors ${
                    dragIndex === idx
                      ? 'border-[#6C4DFF] ring-2 ring-[#6C4DFF]/25'
                      : 'border-[#E5E7F5] dark:border-[#262A42]'
                  }`}
                >
                  <div className="relative h-40 bg-[#F2F3FB] dark:bg-[#0E1019] flex items-center justify-center p-2">
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="max-h-full max-w-full object-contain rounded-lg"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#14162B]/75 text-white text-xs font-mono tabular-nums">
                      {fmt(s.pageBadge, { num: idx + 1 })}
                    </span>
                    <span
                      className="absolute top-2 right-2 p-1 rounded-md bg-white/85 dark:bg-[#1C1F33]/85 text-[#5C6180] dark:text-[#B5BBD6] cursor-grab"
                      title={s.dragHint}
                      aria-hidden="true"
                    >
                      <GripVertical className="w-4 h-4" />
                    </span>
                  </div>

                  <div className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#14162B] dark:text-[#F3F4FC] truncate">
                        {item.file.name}
                      </p>
                      <p className="text-[11px] text-[#5C6180] dark:text-[#9CA1C0] font-mono tabular-nums">
                        {item.width}×{item.height} · {formatBytes(item.file.size)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveItem(idx, idx - 1)}
                        disabled={idx === 0}
                        aria-label={`Move ${item.file.name} up`}
                        className="p-1.5 rounded-lg text-[#5C6180] hover:text-[#6C4DFF] hover:bg-[#F1F0FF] dark:text-[#9CA1C0] dark:hover:bg-[#262246] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, idx + 1)}
                        disabled={idx === items.length - 1}
                        aria-label={`Move ${item.file.name} down`}
                        className="p-1.5 rounded-lg text-[#5C6180] hover:text-[#6C4DFF] hover:bg-[#F1F0FF] dark:text-[#9CA1C0] dark:hover:bg-[#262246] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`${t.common.remove} ${item.file.name}`}
                        className="p-1.5 rounded-lg text-[#5C6180] hover:text-[#E14863] hover:bg-[#FFF0F2] dark:text-[#9CA1C0] dark:hover:bg-[#3A1E28] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleConvert}
              disabled={processing}
              className="clay-button-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>{s.generating}</span>
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>{s.convertBtn}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={processing}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border border-[#E2E5F5] dark:border-[#2C3048] text-[#4E5370] dark:text-[#CBD0EA] hover:bg-[#F3F4FC] dark:hover:bg-[#22253A] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{t.common.reset}</span>
            </button>
          </div>
        </>
      )}

      {pdfResult && (
        <div className="rounded-2xl p-5 bg-[#ECFDF5] dark:bg-[#142D24] border border-[#A7F3D0] dark:border-[#21513E] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-display font-bold text-base text-[#065F46] dark:text-[#6EE7B7]">
              {s.doneTitle}
            </p>
            <p className="text-sm text-[#047857] dark:text-[#A7F3D0] mt-0.5 tabular-nums">
              {pdfResult.filename} · {pdfResult.pageCount}{' '}
              {pdfResult.pageCount === 1 ? t.common.page : t.common.pages} · {formatBytes(pdfResult.blob.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => triggerDownload(pdfResult.blob, pdfResult.filename)}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#059669] hover:bg-[#047857] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{s.downloadBtn}</span>
          </button>
        </div>
      )}
    </div>
  );
}
