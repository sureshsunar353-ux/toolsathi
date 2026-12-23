import { useEffect, useState } from 'react';
import { AlertCircle, Download, Info, Loader2, RotateCcw } from 'lucide-react';
import { FileDropZone } from '../components/FileDropZone';
import { useLanguage } from '../context/LanguageContext';
import {
  canvasToBlob,
  formatBytes,
  isSupportedImageFile,
  loadImageElement,
  MAX_IMAGE_FILE_SIZE_BYTES,
  stripExtension,
  triggerDownload,
} from '../utils/format';

type OutputFormat = 'image/jpeg' | 'image/webp' | 'image/png';

const FORMAT_META: Record<OutputFormat, { ext: string; supportsQuality: boolean }> = {
  'image/jpeg': { ext: 'jpg', supportsQuality: true },
  'image/webp': { ext: 'webp', supportsQuality: true },
  'image/png': { ext: 'png', supportsQuality: false },
};

export default function ImageCompressorTool() {
  const { t } = useLanguage();
  const s = t.toolUI.imageCompressor;

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [sourceDims, setSourceDims] = useState<{ w: number; h: number } | null>(null);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('image/jpeg');
  const [quality, setQuality] = useState<number>(75);
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    };
  }, [sourceUrl]);

  useEffect(() => {
    return () => {
      if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    };
  }, [compressedUrl]);

  const handleFilesSelected = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError(null);

    if (!isSupportedImageFile(file)) {
      setError(s.errUnsupported);
      return;
    }
    if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
      setError(s.errTooLarge);
      return;
    }

    const nextUrl = URL.createObjectURL(file);
    try {
      const img = await loadImageElement(nextUrl);
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      setSourceFile(file);
      setSourceUrl(nextUrl);
      setSourceDims({ w: img.naturalWidth || img.width, h: img.naturalHeight || img.height });
      if (file.type === 'image/webp') setOutputFormat('image/webp');
      else if (file.type === 'image/png') setOutputFormat('image/webp');
      else setOutputFormat('image/jpeg');
    } catch {
      URL.revokeObjectURL(nextUrl);
      setError(s.errRead);
    }
  };

  useEffect(() => {
    if (!sourceUrl || !sourceFile) return;
    let cancelled = false;

    const runCompression = async () => {
      setProcessing(true);
      setError(null);
      try {
        const img = await loadImageElement(sourceUrl);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas context unavailable');

        if (outputFormat === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);

        const q = FORMAT_META[outputFormat].supportsQuality ? quality / 100 : undefined;
        const blob = await canvasToBlob(canvas, outputFormat, q);
        if (cancelled) return;

        const nextCompressedUrl = URL.createObjectURL(blob);
        setCompressedBlob(blob);
        setCompressedUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return nextCompressedUrl;
        });
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : s.errRead);
        }
      } finally {
        if (!cancelled) setProcessing(false);
      }
    };

    const timer = window.setTimeout(runCompression, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [sourceUrl, sourceFile, outputFormat, quality, s.errRead]);

  const handleReset = () => {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    setSourceFile(null);
    setSourceUrl(null);
    setSourceDims(null);
    setCompressedBlob(null);
    setCompressedUrl(null);
    setError(null);
  };

  const handleDownload = () => {
    if (!compressedBlob || !sourceFile) return;
    const ext = FORMAT_META[outputFormat].ext;
    triggerDownload(compressedBlob, `${stripExtension(sourceFile.name)}-compressed.${ext}`);
  };

  const savingsPercent =
    sourceFile && compressedBlob
      ? ((sourceFile.size - compressedBlob.size) / sourceFile.size) * 100
      : 0;

  return (
    <div className="space-y-6">
      {!sourceFile ? (
        <FileDropZone
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          onFilesSelected={handleFilesSelected}
          title={s.dropTitle}
          hint={s.dropHint}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end pb-5 border-b border-[#ECEDF7] dark:border-[#24273C]">
            <div>
              <label htmlFor="comp-format" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2">
                {s.outputFormat}
              </label>
              <select
                id="comp-format"
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value as OutputFormat)}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-[#141624] border border-[#DDE0F2] dark:border-[#2C304A] text-[#14162B] dark:text-[#F3F4FC]"
              >
                <option value="image/jpeg">{s.jpegOpt}</option>
                <option value="image/webp">{s.webpOpt}</option>
                <option value="image/png">{s.pngOpt}</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="comp-quality" className="text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6]">
                  {s.qualityLevel}
                </label>
                <span className="font-mono text-xs font-semibold text-[#6C4DFF] dark:text-[#A78BFA] tabular-nums">
                  {FORMAT_META[outputFormat].supportsQuality ? `${quality}%` : s.lossless}
                </span>
              </div>
              <input
                id="comp-quality"
                type="range"
                min={10}
                max={100}
                step={1}
                disabled={!FORMAT_META[outputFormat].supportsQuality}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="ts-slider w-full disabled:opacity-40"
              />
            </div>
          </div>

          {!FORMAT_META[outputFormat].supportsQuality && (
            <div className="flex items-start gap-2.5 rounded-2xl p-3.5 bg-[#EFF6FF] dark:bg-[#19243C] border border-[#BFDBFE] dark:border-[#283E6B] text-xs sm:text-sm text-[#1E40AF] dark:text-[#93C5FD]">
              <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{s.pngNote}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl p-4 bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42]">
              <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0]">{s.originalSize}</p>
              <p className="mt-1 font-mono font-semibold text-lg text-[#14162B] dark:text-[#F3F4FC] tabular-nums">
                {formatBytes(sourceFile.size)}
              </p>
              {sourceDims && (
                <p className="text-xs text-[#767C9A] font-mono tabular-nums mt-0.5">
                  {sourceDims.w} × {sourceDims.h} px
                </p>
              )}
            </div>

            <div className="rounded-2xl p-4 bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42]">
              <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0]">{s.compressedSize}</p>
              <p className="mt-1 font-mono font-semibold text-lg text-[#14162B] dark:text-[#F3F4FC] tabular-nums">
                {processing ? (
                  <span className="inline-flex items-center gap-2 text-sm text-[#6C4DFF] dark:text-[#A78BFA]">
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    {s.processing}
                  </span>
                ) : compressedBlob ? (
                  formatBytes(compressedBlob.size)
                ) : (
                  '—'
                )}
              </p>
              <p className="text-xs text-[#767C9A] mt-0.5 uppercase">{FORMAT_META[outputFormat].ext}</p>
            </div>

            <div className="rounded-2xl p-4 bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42]">
              <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0]">{s.sizeChange}</p>
              <p
                className={`mt-1 font-mono font-semibold text-lg tabular-nums ${
                  savingsPercent > 0
                    ? 'text-[#059669] dark:text-[#34D399]'
                    : savingsPercent < 0
                      ? 'text-[#D97706] dark:text-[#FBBF24]'
                      : 'text-[#14162B] dark:text-[#F3F4FC]'
                }`}
              >
                {compressedBlob
                  ? savingsPercent >= 0
                    ? `-${savingsPercent.toFixed(1)}%`
                    : `+${Math.abs(savingsPercent).toFixed(1)}%`
                  : '—'}
              </p>
              <p className="text-xs text-[#767C9A] mt-0.5">
                {compressedBlob
                  ? savingsPercent > 0
                    ? s.smaller
                    : savingsPercent < 0
                      ? s.larger
                      : s.same
                  : s.calculating}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <figure className="rounded-2xl overflow-hidden bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42]">
              <figcaption className="px-4 py-2.5 border-b border-[#ECEDF7] dark:border-[#24273C] text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] truncate">
                {s.originalLabel} · {sourceFile.name}
              </figcaption>
              <div className="h-64 p-3 flex items-center justify-center bg-[#F2F3FB] dark:bg-[#0D0F18]">
                {sourceUrl && (
                  <img
                    src={sourceUrl}
                    alt={s.originalLabel}
                    className="max-h-full max-w-full object-contain rounded-lg"
                  />
                )}
              </div>
            </figure>

            <figure className="rounded-2xl overflow-hidden bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42]">
              <figcaption className="px-4 py-2.5 border-b border-[#ECEDF7] dark:border-[#24273C] text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6]">
                {s.compressedPreviewLabel} · {FORMAT_META[outputFormat].ext.toUpperCase()}
              </figcaption>
              <div className="h-64 p-3 flex items-center justify-center bg-[#F2F3FB] dark:bg-[#0D0F18]">
                {compressedUrl ? (
                  <img
                    src={compressedUrl}
                    alt={s.compressedPreviewLabel}
                    className="max-h-full max-w-full object-contain rounded-lg"
                  />
                ) : (
                  <Loader2 className="w-6 h-6 animate-spin text-[#6C4DFF]" aria-hidden="true" />
                )}
              </div>
            </figure>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!compressedBlob || processing}
              className="clay-button-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{s.downloadBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border border-[#E2E5F5] dark:border-[#2C3048] text-[#4E5370] dark:text-[#CBD0EA] hover:bg-[#F3F4FC] dark:hover:bg-[#22253A] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{s.chooseAnother}</span>
            </button>
          </div>
        </>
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
    </div>
  );
}
