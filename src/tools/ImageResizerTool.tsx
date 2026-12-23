import { useEffect, useState } from 'react';
import { AlertCircle, Download, Link2, Loader2, Maximize2, RotateCcw, Unlink2 } from 'lucide-react';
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

type OutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';

const MIN_DIM = 16;
const MAX_DIM = 8000;

export default function ImageResizerTool() {
  const { t, fmt } = useLanguage();
  const s = t.toolUI.imageResizer;

  const presets = [
    { label: s.presetSquare, w: 1080, h: 1080 },
    { label: s.presetHd, w: 1280, h: 720 },
    { label: s.presetFhd, w: 1920, h: 1080 },
    { label: s.presetThumb, w: 400, h: 400 },
    { label: s.presetA4, w: 1240, h: 1754 },
  ];

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [widthInput, setWidthInput] = useState('');
  const [heightInput, setHeightInput] = useState('');
  const [lockRatio, setLockRatio] = useState(true);
  const [format, setFormat] = useState<OutputFormat>('image/png');
  const [resizing, setResizing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; url: string; w: number; h: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    };
  }, [sourceUrl]);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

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

    const url = URL.createObjectURL(file);
    try {
      const img = await loadImageElement(url);
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      if (result?.url) URL.revokeObjectURL(result.url);
      setResult(null);
      setSourceFile(file);
      setSourceUrl(url);
      setOrigW(w);
      setOrigH(h);
      setWidthInput(String(w));
      setHeightInput(String(h));
      if (file.type === 'image/jpeg') setFormat('image/jpeg');
      else if (file.type === 'image/webp') setFormat('image/webp');
      else setFormat('image/png');
    } catch {
      URL.revokeObjectURL(url);
      setError(s.errResize);
    }
  };

  const handleWidthChange = (val: string) => {
    setWidthInput(val);
    setResult(null);
    const num = Number(val);
    if (lockRatio && origW > 0 && origH > 0 && Number.isFinite(num) && num > 0) {
      setHeightInput(String(Math.round((num * origH) / origW)));
    }
  };

  const handleHeightChange = (val: string) => {
    setHeightInput(val);
    setResult(null);
    const num = Number(val);
    if (lockRatio && origW > 0 && origH > 0 && Number.isFinite(num) && num > 0) {
      setWidthInput(String(Math.round((num * origW) / origH)));
    }
  };

  const applyPreset = (w: number, h: number) => {
    setError(null);
    setResult(null);
    setLockRatio(false);
    setWidthInput(String(w));
    setHeightInput(String(h));
  };

  const handleResize = async () => {
    if (!sourceUrl || !sourceFile) return;
    const w = Math.round(Number(widthInput));
    const h = Math.round(Number(heightInput));

    if (!Number.isFinite(w) || !Number.isFinite(h) || w < MIN_DIM || h < MIN_DIM || w > MAX_DIM || h > MAX_DIM) {
      setError(fmt(s.errDims, { min: MIN_DIM, max: MAX_DIM }));
      return;
    }

    setError(null);
    setResizing(true);

    try {
      const img = await loadImageElement(sourceUrl);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error(s.errResize);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
      const blob = await canvasToBlob(canvas, format, format === 'image/png' ? undefined : 0.92);
      const url = URL.createObjectURL(blob);
      setResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return { blob, url, w, h };
      });
    } catch {
      setError(s.errResize);
    } finally {
      setResizing(false);
    }
  };

  const handleDownload = () => {
    if (!result || !sourceFile) return;
    const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
    triggerDownload(result.blob, `${stripExtension(sourceFile.name)}-${result.w}x${result.h}.${ext}`);
  };

  const handleReset = () => {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (result?.url) URL.revokeObjectURL(result.url);
    setSourceFile(null);
    setSourceUrl(null);
    setResult(null);
    setOrigW(0);
    setOrigH(0);
    setWidthInput('');
    setHeightInput('');
    setError(null);
  };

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
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ECEDF7] dark:border-[#24273C]">
            <div>
              <p className="text-sm font-semibold text-[#14162B] dark:text-[#F3F4FC]">{sourceFile.name}</p>
              <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0] font-mono tabular-nums mt-0.5">
                {s.original}: {origW} × {origH} px · {formatBytes(sourceFile.size)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6180] dark:text-[#9CA1C0] hover:text-[#6C4DFF] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{s.changeImage}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3">
              <label htmlFor="resize-width" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2">
                {s.width}
              </label>
              <input
                id="resize-width"
                type="number"
                min={MIN_DIM}
                max={MAX_DIM}
                value={widthInput}
                onChange={(e) => handleWidthChange(e.target.value)}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white dark:bg-[#141624] border border-[#DDE0F2] dark:border-[#2C304A] text-[#14162B] dark:text-[#F3F4FC]"
              />
            </div>

            <div className="md:col-span-2 flex justify-start md:justify-center">
              <button
                type="button"
                onClick={() => setLockRatio((prev) => !prev)}
                aria-pressed={lockRatio}
                className={`w-full md:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                  lockRatio
                    ? 'border-[#6C4DFF]/50 bg-[#F1EDFF] text-[#6C4DFF] dark:bg-[#262148] dark:text-[#A78BFA]'
                    : 'border-[#DDE0F2] dark:border-[#2C304A] text-[#5C6180] dark:text-[#9CA1C0]'
                }`}
              >
                {lockRatio ? <Link2 className="w-3.5 h-3.5" /> : <Unlink2 className="w-3.5 h-3.5" />}
                <span>{lockRatio ? s.ratioLocked : s.freeResize}</span>
              </button>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="resize-height" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2">
                {s.height}
              </label>
              <input
                id="resize-height"
                type="number"
                min={MIN_DIM}
                max={MAX_DIM}
                value={heightInput}
                onChange={(e) => handleHeightChange(e.target.value)}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white dark:bg-[#141624] border border-[#DDE0F2] dark:border-[#2C304A] text-[#14162B] dark:text-[#F3F4FC]"
              />
            </div>

            <div className="md:col-span-4">
              <label htmlFor="resize-format" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2">
                {s.outputFormat}
              </label>
              <select
                id="resize-format"
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value as OutputFormat);
                  setResult(null);
                }}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-[#141624] border border-[#DDE0F2] dark:border-[#2C304A] text-[#14162B] dark:text-[#F3F4FC]"
              >
                <option value="image/png">PNG (.png)</option>
                <option value="image/jpeg">JPEG (.jpg)</option>
                <option value="image/webp">WEBP (.webp)</option>
              </select>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#5C6180] dark:text-[#9CA1C0] mb-2.5">
              {s.presets}
            </p>
            <div className="flex flex-wrap gap-2">
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset.w, preset.h)}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium bg-[#F2F3FB] dark:bg-[#1E2135] text-[#3F4462] dark:text-[#CBD0EA] hover:bg-[#E7E5FF] hover:text-[#6C4DFF] dark:hover:bg-[#29244D] dark:hover:text-[#A78BFA] transition-colors tabular-nums cursor-pointer"
                >
                  {preset.label} ({preset.w}×{preset.h})
                </button>
              ))}
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={handleResize}
              disabled={resizing}
              className="clay-button-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
            >
              {resizing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>{s.resizing}</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                  <span>{s.resizeBtn}</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <figure className="rounded-2xl overflow-hidden bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42]">
              <figcaption className="px-4 py-2.5 border-b border-[#ECEDF7] dark:border-[#24273C] text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] tabular-nums">
                {s.original} · {origW} × {origH} px
              </figcaption>
              <div className="h-60 p-3 flex items-center justify-center bg-[#F2F3FB] dark:bg-[#0D0F18]">
                {sourceUrl && (
                  <img
                    src={sourceUrl}
                    alt={s.original}
                    className="max-h-full max-w-full object-contain rounded-lg"
                  />
                )}
              </div>
            </figure>

            <figure className="rounded-2xl overflow-hidden bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42]">
              <figcaption className="px-4 py-2.5 border-b border-[#ECEDF7] dark:border-[#24273C] text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] tabular-nums">
                {result
                  ? `${s.resizedPreview} · ${result.w} × ${result.h} px (${formatBytes(result.blob.size)})`
                  : s.resizedPreview}
              </figcaption>
              <div className="h-60 p-3 flex items-center justify-center bg-[#F2F3FB] dark:bg-[#0D0F18]">
                {result ? (
                  <img
                    src={result.url}
                    alt={s.resizedPreview}
                    className="max-h-full max-w-full object-contain rounded-lg"
                  />
                ) : (
                  <p className="text-xs text-[#767C9A] dark:text-[#848AA9] text-center px-4">
                    {s.clickToPreview}
                  </p>
                )}
              </div>
            </figure>
          </div>

          {result && (
            <div className="rounded-2xl p-5 bg-[#ECFDF5] dark:bg-[#142D24] border border-[#A7F3D0] dark:border-[#21513E] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-display font-bold text-base text-[#065F46] dark:text-[#6EE7B7]">
                  {s.doneTitle}
                </p>
                <p className="text-sm text-[#047857] dark:text-[#A7F3D0] tabular-nums mt-0.5">
                  {result.w} × {result.h} px · {formatBytes(result.blob.size)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#059669] hover:bg-[#047857] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{s.downloadBtn}</span>
              </button>
            </div>
          )}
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
