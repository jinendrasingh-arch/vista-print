import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import type { CanvasFormat, PrintTemplate, TemplateIndustry } from '../types/print';
import {
  PRINT_TEMPLATES,
  TEMPLATE_INDUSTRIES,
  createDesignFromTemplate,
} from '../data/templates';
import { getProductById } from '../data/catalog';
import { DesignCanvas } from './DesignCanvas';

interface TemplateGalleryProps {
  initialFormat?: CanvasFormat | 'all';
  targetProductId?: string;
  onSelectTemplate: (template: PrintTemplate, overrideProductId?: string) => void;
  onBack: () => void;
}

const FORMAT_FILTERS: { id: CanvasFormat | 'all'; label: string }[] = [
  { id: 'all', label: 'All Formats' },
  { id: 'card', label: 'Visiting Cards' },
  { id: 'letterhead', label: 'Letterheads' },
  { id: 'poster', label: 'Standees & Flyers' },
  { id: 'polo', label: 'Corporate Polos' },
  { id: 'stamp', label: 'Office Stamps' },
];

export function TemplateGallery({
  initialFormat = 'all',
  targetProductId,
  onSelectTemplate,
  onBack,
}: TemplateGalleryProps) {
  const [industry, setIndustry] = useState<TemplateIndustry>('all');
  const [format, setFormat] = useState<CanvasFormat | 'all'>(initialFormat);
  const [query, setQuery] = useState('');

  const targetProduct = targetProductId ? getProductById(targetProductId) : null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRINT_TEMPLATES.filter((tpl) => {
      if (industry !== 'all' && tpl.industry !== industry) return false;
      if (format !== 'all' && tpl.format !== format) return false;
      if (q) {
        const hay = `${tpl.name} ${tpl.industry} ${tpl.previewSummary} ${tpl.defaults.companyName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [industry, format, query]);

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-[#E2E6EC] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-[#525B69] hover:text-[#14181F]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {targetProduct ? `Back to ${targetProduct.name}` : 'Back to Storefront'}
          </button>
          <h1 className="headline-balance font-display text-3xl font-bold tracking-tight text-[#14181F]">
            {targetProduct
              ? `Customize a Template for ${targetProduct.name}`
              : 'Customizable Business Print Templates'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#525B69]">
            Pick an industry-tailored layout and edit text, brand colors, typography, and your company logo live in our Design Studio.
          </p>
        </div>

        {/* Search templates */}
        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8A94A6]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search templates by industry or style"
            placeholder="Search CA, clinic, dark, serif..."
            className="h-10 w-full rounded-lg border border-[#D4DAE3] bg-white pr-3 pl-9 text-sm text-[#14181F] placeholder:text-[#8A94A6] focus:border-[#0061B0] focus:outline-none"
          />
        </div>
      </div>

      {/* Format + Industry interactive filter controls */}
      <div className="mt-6 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#F5F6F8] p-1 w-fit">
          {FORMAT_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFormat(f.id)}
              aria-pressed={format === f.id}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                format === f.id
                  ? 'bg-white text-[#14181F] shadow-sm'
                  : 'text-[#525B69] hover:text-[#14181F]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {TEMPLATE_INDUSTRIES.map((ind) => (
            <button
              key={ind}
              type="button"
              onClick={() => setIndustry(ind)}
              aria-pressed={industry === ind}
              className={`h-9 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                industry === ind
                  ? 'border-[#0061B0] bg-[#EEF5FC] text-[#004B8A]'
                  : 'border-[#E2E6EC] bg-white text-[#525B69] hover:border-[#B9C2CF] hover:text-[#14181F]'
              }`}
            >
              {ind === 'all' ? 'All Industries' : ind}
            </button>
          ))}
        </div>
      </div>

      {/* Templates Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-[#E2E6EC] bg-[#F8F9FB] p-10 text-center">
          <p className="text-sm font-medium text-[#14181F]">
            No templates matched those filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setIndustry('all');
              setFormat('all');
              setQuery('');
            }}
            className="mt-3 inline-flex h-10 items-center rounded-lg bg-[#0061B0] px-4 text-xs font-semibold text-white hover:bg-[#004B8A]"
          >
            Reset Template Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tpl) => {
            const sampleDesign = createDesignFromTemplate(tpl, targetProductId);
            const linkedProduct = getProductById(
              targetProductId ?? tpl.defaultProductId,
            );
            return (
              <article
                key={tpl.id}
                className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#E2E6EC] bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="bg-[#F4F5F7] p-5">
                  <DesignCanvas design={sampleDesign} side="front" compact />
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-[#525B69]">
                      <span>{tpl.industry}</span>
                      <span aria-hidden="true">·</span>
                      <span>{linkedProduct.name}</span>
                    </div>
                    <h2 className="mt-1.5 font-display text-base font-semibold text-[#14181F]">
                      {tpl.name}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#525B69]">
                      {tpl.previewSummary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectTemplate(tpl, targetProductId)}
                    className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#14181F] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0061B0]"
                  >
                    <span>Customize Template</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
