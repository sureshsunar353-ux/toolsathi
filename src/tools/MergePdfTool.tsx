import React, { useState } from 'react';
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
import { formatBytes, isSupportedPdfFile, MAX_PDF_FILE_SIZE_BYTES, triggerDownload } from '../utils/format';

interface PdfItem {
  id: string;
  file: File;
  pageCount: number;
  bytes: Uint8Array;
}

export default function MergePdfTool() {
  const { t, fmt } = useLanguage();
  const s = t.toolUI.mergePdf;

  const [items, setItems] = useState<PdfItem[]>([]);
  const [readingFiles, setReadingFiles] = useState(false);
  const [merging, setMerging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; pageCount: number; filename: string } | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setResult(null);
    setReadingFiles(true);

    const issues: string[] = [];
    const additions: PdfItem[] = [];

    for (const file of files) {
      if (!isSupportedPdfFile(file)) {
        issues.push(`${file.name} (${s.errNotPdf})`);
        continue;
      }
      if (file.size > MAX_PDF_FILE_SIZE_BYTES) {
        issues.push(`${file.name} (${s.errTooLarge})`);
        continue;
      }
      try {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
        additions.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          pageCount: doc.getPageCount(),
          bytes,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message.toLowerCase() : '';
        if (msg.includes('encrypt') || msg.includes('password')) {
          issues.push(`${file.name} (${s.errEncrypted})`);
        } else {
          issues.push(`${file.name} (${s.errInvalid})`);
        }
      }
    }

    if (additions.length > 0) {
      setItems((prev) => [...prev, ...additions]);
    }
    if (issues.length > 0) {
      setError(fmt(s.errCouldNotLoad, { count: issues.length, details: issues.join('; ') }));
    }
    setReadingFiles(false);
  };

  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    setResult(null);
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
  };

  const removeItem = (id: string) => {
    setResult(null);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleDropOnRow = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === targetIndex) return;
    moveItem(dragIndex, targetIndex);
    setDragIndex(null);
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      setError(s.errNeedTwo);
      return;
    }

    setMerging(true);
    setError(null);
    setResult(null);

    try {
      const mergedPdf = await PDFDocument.create();
      let totalPages = 0;

      for (const item of items) {
        const sourcePdf = await PDFDocument.load(item.bytes);
        const copiedPages = await mergedPdf.copyPages(sourcePdf, sourcePdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
        totalPages += copiedPages.length;
      }

      const mergedBytes = await mergedPdf.save();
      const arrayBuffer = mergedBytes.buffer.slice(
        mergedBytes.byteOffset,
        mergedBytes.byteOffset + mergedBytes.byteLength,
      ) as ArrayBuffer;
      const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
      const filename = `toolsathi-merged-${items.length}-files.pdf`;
      setResult({ blob, pageCount: totalPages, filename });
    } catch {
      setError(s.errMerge);
    } finally {
      setMerging(false);
    }
  };

  const handleReset = () => {
    setItems([]);
    setResult(null);
    setError(null);
  };

  const totalPagesSelected = items.reduce((sum, item) => sum + item.pageCount, 0);

  return (
    <div className="space-y-6">
      <FileDropZone
        accept="application/pdf,.pdf"
        multiple
        onFilesSelected={handleFilesSelected}
        title={s.dropTitle}
        hint={s.dropHint}
        disabled={readingFiles || merging}
      />

      {readingFiles && (
        <div className="flex items-center gap-2 text-sm text-[#6C4DFF] dark:text-[#A78BFA]">
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          <span>{s.inspecting}</span>
        </div>
      )}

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
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#ECEDF7] dark:border-[#24273C]">
            <p className="text-sm font-semibold text-[#14162B] dark:text-[#F3F4FC] tabular-nums">
              {fmt(s.summary, {
                files: items.length,
                fileUnit: items.length === 1 ? t.common.file : t.common.files,
                pages: totalPagesSelected,
                pageUnit: totalPagesSelected === 1 ? t.common.page : t.common.pages,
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

          <ul className="space-y-2.5">
            {items.map((item, idx) => (
              <li
                key={item.id}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDropOnRow(e, idx)}
                className={`flex items-center gap-3 rounded-2xl p-3.5 bg-white dark:bg-[#141624] border transition-colors ${
                  dragIndex === idx
                    ? 'border-[#6C4DFF] ring-2 ring-[#6C4DFF]/25'
                    : 'border-[#E5E7F5] dark:border-[#262A42]'
                }`}
              >
                <span className="text-[#8E94B0] dark:text-[#666C8B] cursor-grab shrink-0" aria-hidden="true">
                  <GripVertical className="w-4 h-4" />
                </span>
                <div className="w-10 h-10 rounded-xl bg-[#FFEBEF] dark:bg-[#381C26] text-[#E14863] dark:text-[#FF8A9B] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#14162B] dark:text-[#F3F4FC] truncate">
                    {idx + 1}. {item.file.name}
                  </p>
                  <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0] font-mono tabular-nums mt-0.5">
                    {item.pageCount} {item.pageCount === 1 ? t.common.page : t.common.pages} ·{' '}
                    {formatBytes(item.file.size)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, idx - 1)}
                    disabled={idx === 0}
                    aria-label={`Move ${item.file.name} up`}
                    className="p-2 rounded-lg text-[#5C6180] hover:text-[#6C4DFF] hover:bg-[#F1F0FF] dark:text-[#9CA1C0] dark:hover:bg-[#262246] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, idx + 1)}
                    disabled={idx === items.length - 1}
                    aria-label={`Move ${item.file.name} down`}
                    className="p-2 rounded-lg text-[#5C6180] hover:text-[#6C4DFF] hover:bg-[#F1F0FF] dark:text-[#9CA1C0] dark:hover:bg-[#262246] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`${t.common.remove} ${item.file.name}`}
                    className="p-2 rounded-lg text-[#5C6180] hover:text-[#E14863] hover:bg-[#FFF0F2] dark:text-[#9CA1C0] dark:hover:bg-[#3A1E28] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleMerge}
              disabled={merging || items.length < 2}
              className="clay-button-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
            >
              {merging ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>{s.merging}</span>
                </>
              ) : (
                <span>{fmt(s.mergeBtn, { count: items.length })}</span>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={merging}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border border-[#E2E5F5] dark:border-[#2C3048] text-[#4E5370] dark:text-[#CBD0EA] hover:bg-[#F3F4FC] dark:hover:bg-[#22253A] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{t.common.reset}</span>
            </button>
          </div>
          {items.length === 1 && (
            <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0]">{s.needTwoHint}</p>
          )}
        </>
      )}

      {result && (
        <div className="rounded-2xl p-5 bg-[#ECFDF5] dark:bg-[#142D24] border border-[#A7F3D0] dark:border-[#21513E] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-display font-bold text-base text-[#065F46] dark:text-[#6EE7B7]">
              {s.doneTitle}
            </p>
            <p className="text-sm text-[#047857] dark:text-[#A7F3D0] mt-0.5 tabular-nums">
              {result.filename} · {result.pageCount} {t.common.pages} · {formatBytes(result.blob.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => triggerDownload(result.blob, result.filename)}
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
