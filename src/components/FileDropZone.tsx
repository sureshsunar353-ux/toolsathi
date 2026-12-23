import React, { useRef, useState } from 'react';
import { ShieldCheck, Upload } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface FileDropZoneProps {
  accept: string;
  multiple?: boolean;
  onFilesSelected: (files: File[]) => void;
  title: string;
  hint: string;
  disabled?: boolean;
}

export function FileDropZone({
  accept,
  multiple = false,
  onFilesSelected,
  title,
  hint,
  disabled = false,
}: FileDropZoneProps) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) setDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onFilesSelected(multiple ? files : [files[0]]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0) {
      onFilesSelected(files);
    }
    e.target.value = '';
  };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => {
        if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-label={title}
      className={`relative rounded-2xl border-2 border-dashed p-7 sm:p-10 text-center transition-colors cursor-pointer select-none ${
        dragging
          ? 'border-[#6C4DFF] bg-[#F2EEFF] dark:bg-[#211E3D]'
          : 'border-[#CFD3EB] dark:border-[#323652] bg-[#FAFBFD] dark:bg-[#141624] hover:border-[#6C4DFF]/70 dark:hover:border-[#A78BFA]/70'
      } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={handleInputChange}
        className="sr-only"
      />
      <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-[#EEEBFF] dark:bg-[#262248] text-[#6C4DFF] dark:text-[#A78BFA] flex items-center justify-center">
        <Upload className="w-6 h-6" aria-hidden="true" />
      </div>
      <p className="font-display font-bold text-base sm:text-lg text-[#14162B] dark:text-[#F3F4FC]">
        {title}
      </p>
      <p className="text-sm text-[#5C6180] dark:text-[#9CA1C0] mt-1.5">{hint}</p>
      <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#5C6180] dark:text-[#9CA1C0]">
        <ShieldCheck className="w-3.5 h-3.5 text-[#10B981] shrink-0" aria-hidden="true" />
        <span>{t.common.processedInBrowser}</span>
      </p>
    </div>
  );
}
