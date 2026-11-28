import { useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  ArrowLeft,
  Bookmark,
  Check,
  Download,
  Eye,
  ImagePlus,
  LayoutGrid,
  Palette,
  RotateCcw,
  ShoppingBag,
  Trash2,
  Type,
} from 'lucide-react';
import type {
  DesignState,
  EmblemId,
  FontChoice,
  Product,
  TemplateLayout,
} from '../types/print';
import { PRINT_TEMPLATES, createDesignFromTemplate } from '../data/templates';
import { calculateProductPrice, formatINR, formatQuantityUnit } from '../utils/pricing';
import { DesignCanvas } from './DesignCanvas';

interface DesignStudioProps {
  product: Product;
  initialDesign: DesignState;
  initialStockId: string;
  initialFinishId: string;
  initialQuantity: number;
  initialProjectName?: string;
  onExit: () => void;
  onSaveProject: (payload: {
    projectName: string;
    productId: string;
    stockId: string;
    finishId: string;
    quantity: number;
    design: DesignState;
  }) => void;
  onApproveAndAddToCart: (payload: {
    projectName: string;
    product: Product;
    stockId: string;
    finishId: string;
    quantity: number;
    design: DesignState;
  }) => void;
}

type StudioTab = 'text' | 'style' | 'logo' | 'templates';

const COLOR_PRESETS = [
  {
    name: 'Vista Cobalt',
    primary: '#0061B0',
    accent: '#0F2942',
    bg: '#FFFFFF',
    text: '#14181F',
  },
  {
    name: 'Obsidian Velvet',
    primary: '#38BDF8',
    accent: '#0061B0',
    bg: '#14181F',
    text: '#F8FAFC',
  },
  {
    name: 'Royal Emerald',
    primary: '#166534',
    accent: '#14532D',
    bg: '#FFFFFF',
    text: '#14181F',
  },
  {
    name: 'Warm Atelier',
    primary: '#9A3412',
    accent: '#431407',
    bg: '#FAF9F6',
    text: '#1C1917',
  },
  {
    name: 'Deep Navy Gold',
    primary: '#D97706',
    accent: '#1E293B',
    bg: '#0F172A',
    text: '#F8FAFC',
  },
  {
    name: 'Clinical Teal',
    primary: '#0E7490',
    accent: '#155E75',
    bg: '#FFFFFF',
    text: '#14181F',
  },
];

const EMBLEMS: { id: EmblemId; label: string }[] = [
  { id: 'chevron', label: 'Chevron' },
  { id: 'hexagon', label: 'Hexagon' },
  { id: 'pillar', label: 'Pillar' },
  { id: 'grid', label: 'Arch Grid' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'leaf', label: 'Botanical' },
  { id: 'none', label: 'No Mark' },
];

const LAYOUTS: { id: TemplateLayout; label: string }[] = [
  { id: 'modern-band', label: 'Accent Band' },
  { id: 'minimal-left', label: 'Clean Left' },
  { id: 'editorial-split', label: 'Editorial Split' },
  { id: 'centered-crest', label: 'Centered Crest' },
  { id: 'executive-dark', label: 'Top Bar' },
  { id: 'geometric-corner', label: 'Corner Motif' },
];

const FONTS: { id: FontChoice; label: string }[] = [
  { id: 'jakarta', label: 'Plus Jakarta Sans' },
  { id: 'playfair', label: 'Playfair Serif' },
  { id: 'dm-sans', label: 'DM Sans Clean' },
  { id: 'mono', label: 'JetBrains Mono' },
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPrintableSvg(design: DesignState, side: 'front' | 'back'): string {
  const headline = side === 'front' ? design.companyName : design.backHeadline;
  const sub = side === 'front' ? design.tagline : design.backSubtext;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1050" height="600" viewBox="0 0 1050 600">
  <rect width="1050" height="600" fill="${escapeXml(design.backgroundColor)}" />
  ${
    design.layout === 'modern-band'
      ? `<rect x="0" y="0" width="28" height="600" fill="${escapeXml(design.primaryColor)}" />`
      : ''
  }
  <text x="80" y="130" fill="${escapeXml(design.textColor)}" font-family="sans-serif" font-size="44" font-weight="700">${escapeXml(headline)}</text>
  <text x="80" y="176" fill="${escapeXml(design.textColor)}" opacity="0.75" font-family="sans-serif" font-size="22">${escapeXml(sub)}</text>
  ${
    side === 'front'
      ? `<text x="80" y="340" fill="${escapeXml(design.primaryColor)}" font-family="sans-serif" font-size="34" font-weight="700">${escapeXml(design.personName)}</text>
  <text x="80" y="380" fill="${escapeXml(design.textColor)}" opacity="0.8" font-family="sans-serif" font-size="22">${escapeXml(design.jobTitle)}</text>
  <line x1="80" y1="425" x2="970" y2="425" stroke="${escapeXml(design.textColor)}" stroke-opacity="0.2" stroke-width="2" />
  <text x="80" y="472" fill="${escapeXml(design.textColor)}" font-family="sans-serif" font-size="21">${escapeXml(design.phone)}   |   ${escapeXml(design.email)}   |   ${escapeXml(design.website)}</text>
  <text x="80" y="514" fill="${escapeXml(design.textColor)}" opacity="0.75" font-family="sans-serif" font-size="19">${escapeXml(design.address)}</text>`
      : `<text x="80" y="470" fill="${escapeXml(design.primaryColor)}" font-family="sans-serif" font-size="24" font-weight="600">${escapeXml(design.website)}</text>`
  }
</svg>`;
}

export function DesignStudio({
  product,
  initialDesign,
  initialStockId,
  initialFinishId,
  initialQuantity,
  initialProjectName,
  onExit,
  onSaveProject,
  onApproveAndAddToCart,
}: DesignStudioProps) {
  const [design, setDesign] = useState<DesignState>(initialDesign);
  const [projectName, setProjectName] = useState(
    initialProjectName || `${initialDesign.companyName} — ${product.name}`,
  );
  const [activeTab, setActiveTab] = useState<StudioTab>('text');
  const [side, setSide] = useState<'front' | 'back'>('front');
  const [showGuides, setShowGuides] = useState(true);
  const [zoom, setZoom] = useState<number>(100);
  const [stockId, setStockId] = useState(initialStockId);
  const [finishId, setFinishId] = useState(initialFinishId);
  const [quantity, setQuantity] = useState(initialQuantity);
  const [savedNotice, setSavedNotice] = useState(false);
  const [logoError, setLogoError] = useState('');
  const logoInputRef = useRef<HTMLInputElement>(null);

  const pricing = useMemo(
    () => calculateProductPrice(product, stockId, finishId, quantity),
    [product, stockId, finishId, quantity],
  );

  const updateField = <K extends keyof DesignState>(key: K, value: DesignState[K]) => {
    setDesign((prev) => ({ ...prev, [key]: value }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLogoError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLogoError('Upload a PNG, JPG, or SVG logo file.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setLogoError('Logo image must be under 3 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('customLogoDataUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadProof = () => {
    const svg = buildPrintableSvg(design, side);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${side}-proof.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleSave = () => {
    onSaveProject({
      projectName: projectName.trim() || `${design.companyName} Design`,
      productId: product.id,
      stockId,
      finishId,
      quantity,
      design,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  const roundedCorners = finishId === 'rounded-corners';

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#F1F3F6]">
      {/* Studio Top Bar */}
      <div className="border-b border-[#E2E6EC] bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E6EC] px-3 text-xs font-medium text-[#14181F] hover:bg-[#F5F6F8] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Exit Studio
            </button>

            <div className="min-w-0">
              <label htmlFor="studio-project-name" className="sr-only">
                Project Name
              </label>
              <input
                id="studio-project-name"
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="w-56 sm:w-72 truncate rounded-md border border-transparent bg-transparent px-2 py-1 font-display text-sm font-semibold text-[#14181F] hover:border-[#D4DAE3] focus:border-[#0061B0] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadProof}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E6EC] bg-white px-3 text-xs font-medium text-[#14181F] hover:bg-[#F5F6F8] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download Proof
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E6EC] bg-white px-3 text-xs font-semibold text-[#14181F] hover:bg-[#F5F6F8] whitespace-nowrap"
            >
              {savedNotice ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  Saved to Projects
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  Save Project
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                onApproveAndAddToCart({
                  projectName: projectName.trim() || `${design.companyName} Design`,
                  product,
                  stockId,
                  finishId,
                  quantity,
                  design,
                })
              }
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0061B0] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#004B8A] whitespace-nowrap"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Approve & Add to Cart · {formatINR(pricing.totalInclusiveGst)}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Studio Split Layout */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
        {/* Left Customization Controls Panel */}
        <aside className="border-r border-[#E2E6EC] bg-white lg:col-span-4 xl:col-span-4">
          {/* Tool Tabs */}
          <div
            role="tablist"
            aria-label="Design studio tools"
            className="grid grid-cols-4 border-b border-[#E2E6EC] bg-[#F8F9FB]"
          >
            {(
              [
                { id: 'text', label: 'Text', icon: Type },
                { id: 'style', label: 'Colors', icon: Palette },
                { id: 'logo', label: 'Logo', icon: ImagePlus },
                { id: 'templates', label: 'Layouts', icon: LayoutGrid },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center justify-center gap-1 py-3 text-xs font-medium transition-colors ${
                    active
                      ? 'border-b-2 border-[#0061B0] bg-white text-[#0061B0]'
                      : 'text-[#525B69] hover:text-[#14181F]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="max-h-[calc(100vh-190px)] overflow-y-auto px-5 pt-5 pb-10 space-y-5">
            {activeTab === 'text' && (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-semibold text-[#14181F]">
                    {side === 'front' ? 'Front Side Text Fields' : 'Back Side Text Fields'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setDesign(initialDesign)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#525B69] hover:text-[#14181F]"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Reset
                  </button>
                </div>

                {side === 'front' ? (
                  <div className="space-y-3.5">
                    <div>
                      <label htmlFor="field-company" className="block text-xs font-medium text-[#525B69]">
                        Company / Brand Name
                      </label>
                      <input
                        id="field-company"
                        type="text"
                        value={design.companyName}
                        onChange={(e) => updateField('companyName', e.target.value)}
                        className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 text-sm text-[#14181F] focus:border-[#0061B0] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="field-tagline" className="block text-xs font-medium text-[#525B69]">
                        Tagline / Services
                      </label>
                      <input
                        id="field-tagline"
                        type="text"
                        value={design.tagline}
                        onChange={(e) => updateField('tagline', e.target.value)}
                        className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 text-sm text-[#14181F] focus:border-[#0061B0] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="field-person" className="block text-xs font-medium text-[#525B69]">
                          Full Name
                        </label>
                        <input
                          id="field-person"
                          type="text"
                          value={design.personName}
                          onChange={(e) => updateField('personName', e.target.value)}
                          className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 text-sm text-[#14181F] focus:border-[#0061B0] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="field-title" className="block text-xs font-medium text-[#525B69]">
                          Role / Designation
                        </label>
                        <input
                          id="field-title"
                          type="text"
                          value={design.jobTitle}
                          onChange={(e) => updateField('jobTitle', e.target.value)}
                          className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 text-sm text-[#14181F] focus:border-[#0061B0] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="field-phone" className="block text-xs font-medium text-[#525B69]">
                          Phone / WhatsApp
                        </label>
                        <input
                          id="field-phone"
                          type="text"
                          value={design.phone}
                          onChange={(e) => updateField('phone', e.target.value)}
                          className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 text-sm text-[#14181F] focus:border-[#0061B0] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="field-email" className="block text-xs font-medium text-[#525B69]">
                          Email Address
                        </label>
                        <input
                          id="field-email"
                          type="email"
                          value={design.email}
                          onChange={(e) => updateField('email', e.target.value)}
                          className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 text-sm text-[#14181F] focus:border-[#0061B0] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="field-website" className="block text-xs font-medium text-[#525B69]">
                        Website
                      </label>
                      <input
                        id="field-website"
                        type="text"
                        value={design.website}
                        onChange={(e) => updateField('website', e.target.value)}
                        className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 text-sm text-[#14181F] focus:border-[#0061B0] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="field-address" className="block text-xs font-medium text-[#525B69]">
                        Office Address / GSTIN
                      </label>
                      <input
                        id="field-address"
                        type="text"
                        value={design.address}
                        onChange={(e) => updateField('address', e.target.value)}
                        className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 text-sm text-[#14181F] focus:border-[#0061B0] focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <div>
                      <label htmlFor="field-back-headline" className="block text-xs font-medium text-[#525B69]">
                        Back Headline
                      </label>
                      <input
                        id="field-back-headline"
                        type="text"
                        value={design.backHeadline}
                        onChange={(e) => updateField('backHeadline', e.target.value)}
                        className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 text-sm text-[#14181F] focus:border-[#0061B0] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="field-back-subtext" className="block text-xs font-medium text-[#525B69]">
                        Services / Clinic Timings / Secondary Line
                      </label>
                      <textarea
                        id="field-back-subtext"
                        rows={3}
                        value={design.backSubtext}
                        onChange={(e) => updateField('backSubtext', e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#D4DAE3] p-3 text-sm text-[#14181F] focus:border-[#0061B0] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Typography & Alignment */}
                <div className="border-t border-[#E2E6EC] pt-4 space-y-3">
                  <div className="text-xs font-semibold text-[#14181F]">
                    Typography & Alignment
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {FONTS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => updateField('fontFamily', f.id)}
                        aria-pressed={design.fontFamily === f.id}
                        className={`h-9 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                          design.fontFamily === f.id
                            ? 'border-[#0061B0] bg-[#EEF5FC] text-[#004B8A]'
                            : 'border-[#E2E6EC] bg-white text-[#14181F] hover:border-[#B9C2CF]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateField('alignment', 'left')}
                      aria-pressed={design.alignment === 'left'}
                      className={`inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium ${
                        design.alignment === 'left'
                          ? 'border-[#0061B0] bg-[#EEF5FC] text-[#004B8A]'
                          : 'border-[#E2E6EC] text-[#525B69]'
                      }`}
                    >
                      <AlignLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Left Align
                    </button>
                    <button
                      type="button"
                      onClick={() => updateField('alignment', 'center')}
                      aria-pressed={design.alignment === 'center'}
                      className={`inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium ${
                        design.alignment === 'center'
                          ? 'border-[#0061B0] bg-[#EEF5FC] text-[#004B8A]'
                          : 'border-[#E2E6EC] text-[#525B69]'
                      }`}
                    >
                      <AlignCenter className="h-3.5 w-3.5" aria-hidden="true" />
                      Center Align
                    </button>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'style' && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-sm font-semibold text-[#14181F]">
                    Curated Brand Palettes
                  </h2>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          setDesign((prev) => ({
                            ...prev,
                            primaryColor: preset.primary,
                            accentColor: preset.accent,
                            backgroundColor: preset.bg,
                            textColor: preset.text,
                          }))
                        }
                        className="flex items-center gap-2.5 rounded-lg border border-[#E2E6EC] p-2.5 text-left hover:border-[#0061B0]"
                      >
                        <div className="flex shrink-0 overflow-hidden rounded border border-black/10">
                          <span
                            className="h-6 w-4"
                            style={{ backgroundColor: preset.bg }}
                          />
                          <span
                            className="h-6 w-4"
                            style={{ backgroundColor: preset.primary }}
                          />
                        </div>
                        <span className="text-xs font-medium text-[#14181F]">
                          {preset.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 border-t border-[#E2E6EC] pt-4">
                  <div className="text-xs font-semibold text-[#14181F]">
                    Custom Swatches
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <label className="block text-[11px] text-[#525B69]">
                      Brand Accent
                      <input
                        type="color"
                        value={design.primaryColor}
                        onChange={(e) => updateField('primaryColor', e.target.value)}
                        className="mt-1 h-9 w-full cursor-pointer rounded border border-[#D4DAE3] bg-white p-0.5"
                      />
                    </label>
                    <label className="block text-[11px] text-[#525B69]">
                      Background
                      <input
                        type="color"
                        value={design.backgroundColor}
                        onChange={(e) => updateField('backgroundColor', e.target.value)}
                        className="mt-1 h-9 w-full cursor-pointer rounded border border-[#D4DAE3] bg-white p-0.5"
                      />
                    </label>
                    <label className="block text-[11px] text-[#525B69]">
                      Text Ink
                      <input
                        type="color"
                        value={design.textColor}
                        onChange={(e) => updateField('textColor', e.target.value)}
                        className="mt-1 h-9 w-full cursor-pointer rounded border border-[#D4DAE3] bg-white p-0.5"
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-2.5 border-t border-[#E2E6EC] pt-4">
                  <div className="text-xs font-semibold text-[#14181F]">
                    Card Structure Layout
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {LAYOUTS.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => updateField('layout', l.id)}
                        aria-pressed={design.layout === l.id}
                        className={`h-9 rounded-lg border px-3 text-xs font-medium ${
                          design.layout === l.id
                            ? 'border-[#0061B0] bg-[#EEF5FC] text-[#004B8A]'
                            : 'border-[#E2E6EC] text-[#14181F] hover:border-[#B9C2CF]'
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'logo' && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-sm font-semibold text-[#14181F]">
                    Upload Your Company Logo
                  </h2>
                  <p className="mt-1 text-xs text-[#525B69]">
                    Supports transparent PNG, SVG, or high-resolution JPG (max 3 MB).
                  </p>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml,image/webp"
                    onChange={handleLogoUpload}
                    aria-label="Upload company logo image"
                    className="mt-3 block w-full text-xs text-[#525B69] file:mr-3 file:rounded-md file:border-0 file:bg-[#EEF5FC] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#0061B0]"
                  />
                  {logoError && (
                    <p role="alert" className="mt-2 text-xs text-rose-700">
                      {logoError}
                    </p>
                  )}
                  {design.customLogoDataUrl && (
                    <div className="mt-3 flex items-center justify-between rounded-lg border border-[#E2E6EC] bg-[#F8F9FB] p-2.5">
                      <img
                        src={design.customLogoDataUrl}
                        alt="Uploaded logo preview"
                        className="h-9 w-9 object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => updateField('customLogoDataUrl', undefined)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove Logo
                      </button>
                    </div>
                  )}
                </div>

                <div className="border-t border-[#E2E6EC] pt-4">
                  <div className="text-xs font-semibold text-[#14181F]">
                    Or Pick a Vector Monogram Mark
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {EMBLEMS.map((em) => (
                      <button
                        key={em.id}
                        type="button"
                        onClick={() => {
                          updateField('customLogoDataUrl', undefined);
                          updateField('emblem', em.id);
                        }}
                        aria-pressed={!design.customLogoDataUrl && design.emblem === em.id}
                        className={`h-9 rounded-lg border px-3 text-xs font-medium ${
                          !design.customLogoDataUrl && design.emblem === em.id
                            ? 'border-[#0061B0] bg-[#EEF5FC] text-[#004B8A]'
                            : 'border-[#E2E6EC] text-[#14181F] hover:border-[#B9C2CF]'
                        }`}
                      >
                        {em.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'templates' && (
              <div className="space-y-3">
                <h2 className="font-display text-sm font-semibold text-[#14181F]">
                  Switch Industry Template
                </h2>
                <p className="text-xs text-[#525B69]">
                  Applies a new preset layout & palette while keeping your current product configuration.
                </p>
                <div className="space-y-3">
                  {PRINT_TEMPLATES.map((tpl) => {
                    const preview = createDesignFromTemplate(tpl, product.id);
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() =>
                          setDesign((prev) => ({
                            ...createDesignFromTemplate(tpl, product.id),
                            companyName: prev.companyName,
                            personName: prev.personName,
                            phone: prev.phone,
                            email: prev.email,
                            website: prev.website,
                          }))
                        }
                        className="w-full rounded-lg border border-[#E2E6EC] bg-[#F8F9FB] p-3 text-left transition-colors hover:border-[#0061B0]"
                      >
                        <DesignCanvas design={preview} compact />
                        <div className="mt-2 flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#14181F]">
                            {tpl.name}
                          </span>
                          <span className="text-[#525B69]">{tpl.industry}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Center Live Print Preview Desk */}
        <div className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-8 xl:col-span-8">
          {/* Canvas Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Front / Back Switcher */}
            <div className="inline-flex items-center gap-1 rounded-lg border border-[#D4DAE3] bg-white p-1">
              <button
                type="button"
                onClick={() => setSide('front')}
                aria-pressed={side === 'front'}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  side === 'front'
                    ? 'bg-[#14181F] text-white'
                    : 'text-[#525B69] hover:text-[#14181F]'
                }`}
              >
                Front Side
              </button>
              <button
                type="button"
                onClick={() => setSide('back')}
                aria-pressed={side === 'back'}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  side === 'back'
                    ? 'bg-[#14181F] text-white'
                    : 'text-[#525B69] hover:text-[#14181F]'
                }`}
              >
                Back Side
              </button>
            </div>

            {/* Guides + Zoom */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowGuides((g) => !g)}
                aria-pressed={showGuides}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium ${
                  showGuides
                    ? 'border-[#0061B0] bg-[#EEF5FC] text-[#004B8A]'
                    : 'border-[#D4DAE3] bg-white text-[#525B69]'
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                {showGuides ? 'Bleed & Safe Guides: On' : 'Bleed Guides: Off'}
              </button>

              <div className="hidden sm:inline-flex items-center rounded-lg border border-[#D4DAE3] bg-white p-0.5 text-xs font-mono">
                {[85, 100, 115].map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setZoom(z)}
                    className={`rounded px-2 py-1 ${
                      zoom === z
                        ? 'bg-[#F1F3F6] font-semibold text-[#14181F]'
                        : 'text-[#525B69]'
                    }`}
                  >
                    {z}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Canvas Stage */}
          <div className="my-8 flex flex-1 items-center justify-center">
            <div
              className="w-full max-w-[640px] transition-transform duration-150"
              style={{ transform: `scale(${zoom / 100})` }}
            >
              <DesignCanvas
                design={design}
                side={side}
                showGuides={showGuides}
                roundedCorners={roundedCorners}
                className="shadow-lg"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#525B69]">
                <span className="font-mono">
                  {product.dimensionsLabel} · 300 DPI CMYK Ready
                </span>
                <span>
                  Keep critical text inside the green safe area line
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Print Options Strip */}
          <div className="rounded-xl border border-[#E2E6EC] bg-white p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="studio-stock" className="block text-[11px] font-medium text-[#525B69]">
                  Paper / Material
                </label>
                <select
                  id="studio-stock"
                  value={stockId}
                  onChange={(e) => setStockId(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#D4DAE3] bg-white px-2.5 text-xs font-medium text-[#14181F]"
                >
                  {product.stockOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="studio-finish" className="block text-[11px] font-medium text-[#525B69]">
                  Finish / Corners
                </label>
                <select
                  id="studio-finish"
                  value={finishId}
                  onChange={(e) => setFinishId(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#D4DAE3] bg-white px-2.5 text-xs font-medium text-[#14181F]"
                >
                  {product.finishOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="studio-qty" className="block text-[11px] font-medium text-[#525B69]">
                  Quantity ({product.unitLabel})
                </label>
                <select
                  id="studio-qty"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="mt-1 h-9 w-full rounded-lg border border-[#D4DAE3] bg-white px-2.5 font-mono text-xs font-semibold text-[#14181F]"
                >
                  {product.quantityTiers.map((tier) => {
                    const tierCalc = calculateProductPrice(
                      product,
                      stockId,
                      finishId,
                      tier.qty,
                    );
                    return (
                      <option key={tier.qty} value={tier.qty}>
                        {formatQuantityUnit(tier.qty, product.unitLabel)} —{' '}
                        {formatINR(tierCalc.totalInclusiveGst)}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
