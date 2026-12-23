import { en } from '../i18n/en';
import { ne } from '../i18n/ne';

export type CategoryId =
  | 'pdf'
  | 'image'
  | 'utility'
  | 'text'
  | 'calculators'
  | 'nepali'
  | 'student';

export type ToolId =
  | 'image-to-pdf'
  | 'merge-pdf'
  | 'image-compressor'
  | 'image-resizer'
  | 'qr-code-generator'
  | 'word-counter'
  | 'nepali-date-converter'
  | 'gpa-calculator'
  | 'percentage-calculator';

export interface ToolCategory {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  accentFrom: string;
  accentTo: string;
}

export interface ToolDefinition {
  id: ToolId;
  slug: string;
  path: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  categoryId: CategoryId;
  keywords: string[];
  popular: boolean;
  processesFiles: boolean;
  howToUse: string[];
  relatedIds: ToolId[];
}

export interface PlannedTool {
  name: string;
  categoryId: CategoryId;
  description: string;
}

export const CATEGORIES: ToolCategory[] = [
  {
    id: 'pdf',
    name: 'PDF Tools',
    shortName: 'PDF',
    description: 'Create and combine PDF documents locally without uploading files.',
    accentFrom: '#FF6B6B',
    accentTo: '#E14D6A',
  },
  {
    id: 'image',
    name: 'Image Tools',
    shortName: 'Images',
    description: 'Compress and resize JPG, PNG, and WEBP images right in your browser.',
    accentFrom: '#477BFF',
    accentTo: '#38BDF8',
  },
  {
    id: 'utility',
    name: 'Utility Tools',
    shortName: 'Utility',
    description: 'Everyday quick utilities including customizable private QR code generation.',
    accentFrom: '#6C4DFF',
    accentTo: '#477BFF',
  },
  {
    id: 'text',
    name: 'Text Tools',
    shortName: 'Text',
    description: 'Count words, analyze structure, and format writing instantly.',
    accentFrom: '#22C58B',
    accentTo: '#10B981',
  },
  {
    id: 'calculators',
    name: 'Calculators',
    shortName: 'Math',
    description: 'Fast, clear math helpers for percentages, growth, and ratios.',
    accentFrom: '#F59E0B',
    accentTo: '#F97316',
  },
  {
    id: 'nepali',
    name: 'Nepali Tools',
    shortName: 'Nepali',
    description: 'Accurate Bikram Sambat and Gregorian calendar utilities.',
    accentFrom: '#7C5CFF',
    accentTo: '#A78BFA',
  },
  {
    id: 'student',
    name: 'Student Tools',
    shortName: 'Student',
    description: 'Academic planners and NEB GPA calculators built for everyday study.',
    accentFrom: '#EC4899',
    accentTo: '#A855F7',
  },
];

export const TOOLS: ToolDefinition[] = [
  {
    id: 'qr-code-generator',
    slug: 'qr-code-generator',
    path: '/tools/qr-code-generator',
    name: en.tools['qr-code-generator'].name,
    shortDescription: en.tools['qr-code-generator'].shortDescription,
    longDescription: en.tools['qr-code-generator'].longDescription,
    categoryId: 'utility',
    keywords: [
      'qr',
      'qr code',
      'qr generator',
      'create qr',
      'qr maker',
      'barcode',
      'scan',
      'wifi qr',
      'url qr',
      'link qr',
      'sms qr',
      'email qr',
      'phone qr',
      'svg qr',
      'png qr',
      'qr banaune',
      'qr code banaune',
      'kewar',
      'QR कोड',
      'क्युआर कोड',
      'क्यूआर कोड',
      'क्युआर बनाउने',
      'QR बनाउने',
      'वाइफाइ QR',
      'लिंक QR',
    ],
    popular: true,
    processesFiles: true,
    howToUse: en.tools['qr-code-generator'].howToUse,
    relatedIds: ['image-compressor', 'image-resizer', 'image-to-pdf'],
  },
  {
    id: 'image-to-pdf',
    slug: 'image-to-pdf',
    path: '/tools/image-to-pdf',
    name: en.tools['image-to-pdf'].name,
    shortDescription: en.tools['image-to-pdf'].shortDescription,
    longDescription: en.tools['image-to-pdf'].longDescription,
    categoryId: 'pdf',
    keywords: [
      'jpg to pdf',
      'png to pdf',
      'webp to pdf',
      'photo to pdf',
      'image to pdf',
      'convert image',
      'document',
      'pdf creator',
      'scan',
      'photo lai pdf banaune',
      'tasbir bata pdf',
      'image bata pdf',
      'pdf banaune',
      'फोटोबाट पीडीएफ',
      'फोटोबाट pdf',
      'तस्बिरबाट pdf',
      'तस्बिरबाट पीडीएफ',
      'इमेज पीडीएफ',
    ],
    popular: true,
    processesFiles: true,
    howToUse: en.tools['image-to-pdf'].howToUse,
    relatedIds: ['merge-pdf', 'image-compressor', 'image-resizer'],
  },
  {
    id: 'merge-pdf',
    slug: 'merge-pdf',
    path: '/tools/merge-pdf',
    name: en.tools['merge-pdf'].name,
    shortDescription: en.tools['merge-pdf'].shortDescription,
    longDescription: en.tools['merge-pdf'].longDescription,
    categoryId: 'pdf',
    keywords: [
      'combine pdf',
      'join pdf',
      'pdf merger',
      'append pdf',
      'documents',
      'bind pdf',
      'pdf jodne',
      'pdf milaaune',
      'dui pdf jodne',
      'पीडीएफ जोड्ने',
      'pdf जोड्ने',
      'पीडीएफ मिलाउने',
    ],
    popular: true,
    processesFiles: true,
    howToUse: en.tools['merge-pdf'].howToUse,
    relatedIds: ['image-to-pdf', 'qr-code-generator', 'image-compressor'],
  },
  {
    id: 'image-compressor',
    slug: 'image-compressor',
    path: '/tools/image-compressor',
    name: en.tools['image-compressor'].name,
    shortDescription: en.tools['image-compressor'].shortDescription,
    longDescription: en.tools['image-compressor'].longDescription,
    categoryId: 'image',
    keywords: [
      'compress image',
      'image compress',
      'reduce photo size',
      'shrink jpg',
      'webp converter',
      'optimize image',
      'kb reducer',
      'photo sano banaune',
      'image sano banaune',
      'photo size ghataune',
      'फोटो सानो बनाउने',
      'तस्बिर कम्प्रेस',
      'फोटो साइज घटाउने',
    ],
    popular: true,
    processesFiles: true,
    howToUse: en.tools['image-compressor'].howToUse,
    relatedIds: ['image-resizer', 'image-to-pdf', 'qr-code-generator'],
  },
  {
    id: 'image-resizer',
    slug: 'image-resizer',
    path: '/tools/image-resizer',
    name: en.tools['image-resizer'].name,
    shortDescription: en.tools['image-resizer'].shortDescription,
    longDescription: en.tools['image-resizer'].longDescription,
    categoryId: 'image',
    keywords: [
      'resize photo',
      'change dimensions',
      'scale image',
      'pixel size',
      'aspect ratio',
      'passport size',
      'photo size milaune',
      'photo resize garne',
      'तस्बिर रिसाइज',
      'फोटो साइज मिलाउने',
    ],
    popular: false,
    processesFiles: true,
    howToUse: en.tools['image-resizer'].howToUse,
    relatedIds: ['image-compressor', 'image-to-pdf', 'qr-code-generator'],
  },
  {
    id: 'word-counter',
    slug: 'word-counter',
    path: '/tools/word-counter',
    name: en.tools['word-counter'].name,
    shortDescription: en.tools['word-counter'].shortDescription,
    longDescription: en.tools['word-counter'].longDescription,
    categoryId: 'text',
    keywords: [
      'character counter',
      'letter count',
      'essay length',
      'reading time',
      'uppercase',
      'lowercase',
      'text tool',
      'sabda ganne',
      'akshar ganne',
      'शब्द गन्ने',
      'अक्षर गन्ने',
      'शब्द गणक',
    ],
    popular: true,
    processesFiles: false,
    howToUse: en.tools['word-counter'].howToUse,
    relatedIds: ['qr-code-generator', 'gpa-calculator', 'percentage-calculator'],
  },
  {
    id: 'nepali-date-converter',
    slug: 'nepali-date-converter',
    path: '/tools/nepali-date-converter',
    name: en.tools['nepali-date-converter'].name,
    shortDescription: en.tools['nepali-date-converter'].shortDescription,
    longDescription: en.tools['nepali-date-converter'].longDescription,
    categoryId: 'nepali',
    keywords: [
      'bs to ad',
      'ad to bs',
      'bikram sambat',
      'nepali calendar',
      'miti',
      'date converter',
      'nepal',
      'nepali date',
      'nepali miti',
      'miti parivartan',
      'english to nepali date',
      'नेपाली मिति',
      'मिति रूपान्तरण',
      'बिक्रम संवत्',
      'पात्रो',
    ],
    popular: true,
    processesFiles: false,
    howToUse: en.tools['nepali-date-converter'].howToUse,
    relatedIds: ['gpa-calculator', 'percentage-calculator', 'word-counter'],
  },
  {
    id: 'gpa-calculator',
    slug: 'gpa-calculator',
    path: '/tools/gpa-calculator',
    name: en.tools['gpa-calculator'].name,
    shortDescription: en.tools['gpa-calculator'].shortDescription,
    longDescription: en.tools['gpa-calculator'].longDescription,
    categoryId: 'student',
    keywords: [
      'neb',
      'gpa',
      'nepal board',
      'grade point average',
      'see gpa',
      'grade calculator',
      'credit hours',
      'class 11',
      'class 12',
      'gpa nikalne',
      'result calculator',
      'जीपीए',
      'ग्रेड गणना',
      'GPA क्यालकुलेटर',
    ],
    popular: true,
    processesFiles: false,
    howToUse: en.tools['gpa-calculator'].howToUse,
    relatedIds: ['percentage-calculator', 'nepali-date-converter', 'word-counter'],
  },
  {
    id: 'percentage-calculator',
    slug: 'percentage-calculator',
    path: '/tools/percentage-calculator',
    name: en.tools['percentage-calculator'].name,
    shortDescription: en.tools['percentage-calculator'].shortDescription,
    longDescription: en.tools['percentage-calculator'].longDescription,
    categoryId: 'calculators',
    keywords: [
      'percent',
      'percentage increase',
      'percentage decrease',
      'discount calculator',
      'math',
      'marks percentage',
      'ratio',
      'pratishat',
      'pratishat nikalne',
      'percent nikalne',
      'प्रतिशत',
      'प्रतिशत निकाल्ने',
    ],
    popular: false,
    processesFiles: false,
    howToUse: en.tools['percentage-calculator'].howToUse,
    relatedIds: ['gpa-calculator', 'word-counter', 'nepali-date-converter'],
  },
];

// Roadmap entries kept separate from live TOOLS so unfinished features never appear as active tools
export const PLANNED_TOOLS: PlannedTool[] = [
  { name: 'PDF Splitter', categoryId: 'pdf', description: 'Extract specific pages or split PDFs by range.' },
  { name: 'PDF to Image', categoryId: 'pdf', description: 'Render PDF pages into crisp JPG or PNG images.' },
  { name: 'JPG to PNG', categoryId: 'image', description: 'Instant format conversion with transparency support.' },
  { name: 'Nepali Unicode Tools', categoryId: 'nepali', description: 'Romanized typing and Preeti-to-Unicode converter.' },
  { name: 'CV Builder', categoryId: 'student', description: 'Clean resume builder with instant PDF export.' },
  { name: 'EMI Calculator', categoryId: 'calculators', description: 'Loan installment schedule and interest breakdown.' },
];

export function getCategoryById(id: CategoryId): ToolCategory | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function getToolById(id: ToolId): ToolDefinition | undefined {
  return TOOLS.find((t) => t.id === id);
}

export function getToolsByCategory(categoryId: CategoryId): ToolDefinition[] {
  return TOOLS.filter((t) => t.categoryId === categoryId);
}

function normalizeForSearch(input: string): string {
  return input
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Smart bilingual search matching English, Devanagari Nepali, and Romanized Nepali keywords regardless of active UI language
export function searchTools(query: string): ToolDefinition[] {
  const normalized = normalizeForSearch(query);
  if (!normalized) return TOOLS;

  const terms = normalized.split(' ').filter(Boolean);
  return TOOLS.filter((tool) => {
    const enCat = en.categories[tool.categoryId];
    const neCat = ne.categories[tool.categoryId];
    const enTool = en.tools[tool.id];
    const neTool = ne.tools[tool.id];

    const haystack = normalizeForSearch(
      [
        tool.name,
        enTool.name,
        enTool.shortDescription,
        neTool.name,
        neTool.shortDescription,
        enCat.name,
        enCat.shortName,
        neCat.name,
        neCat.shortName,
        ...tool.keywords,
      ].join(' '),
    );

    return terms.every((term) => haystack.includes(term));
  });
}
