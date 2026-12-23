import React, { lazy, Suspense } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { getToolBySlug, ToolId } from '../registry/tools';
import { useLanguage } from '../context/LanguageContext';
import { ToolPageLayout } from '../components/ToolPageLayout';
import { NotFoundPage } from './NotFoundPage';

const TOOL_COMPONENTS: Record<ToolId, React.LazyExoticComponent<React.ComponentType>> = {
  'image-to-pdf': lazy(() => import('../tools/ImageToPdfTool')),
  'merge-pdf': lazy(() => import('../tools/MergePdfTool')),
  'image-compressor': lazy(() => import('../tools/ImageCompressorTool')),
  'image-resizer': lazy(() => import('../tools/ImageResizerTool')),
  'qr-code-generator': lazy(() => import('../tools/QrCodeGeneratorTool')),
  'word-counter': lazy(() => import('../tools/WordCounterTool')),
  'nepali-date-converter': lazy(() => import('../tools/NepaliDateConverterTool')),
  'gpa-calculator': lazy(() => import('../tools/GpaCalculatorTool')),
  'percentage-calculator': lazy(() => import('../tools/PercentageCalculatorTool')),
};

function ToolLoadingFallback() {
  const { t } = useLanguage();
  return (
    <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#5C6180] dark:text-[#9CA1C0]">
      <Loader2 className="w-6 h-6 animate-spin text-[#6C4DFF] dark:text-[#A78BFA]" aria-hidden="true" />
      <p className="text-sm">{t.common.loadingTool}</p>
    </div>
  );
}

export function ToolRoutePage() {
  const { slug } = useParams<{ slug: string }>();
  const tool = slug ? getToolBySlug(slug) : undefined;

  if (!tool) {
    return <NotFoundPage />;
  }

  const ActiveTool = TOOL_COMPONENTS[tool.id];

  return (
    <ToolPageLayout tool={tool}>
      <Suspense fallback={<ToolLoadingFallback />}>
        <ActiveTool />
      </Suspense>
    </ToolPageLayout>
  );
}
