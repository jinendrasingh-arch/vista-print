import type { DesignState, EmblemId, FontChoice } from '../types/print';

interface DesignCanvasProps {
  design: DesignState;
  side?: 'front' | 'back';
  showGuides?: boolean;
  compact?: boolean;
  roundedCorners?: boolean;
  className?: string;
}

function resolveFontStack(choice: FontChoice): string {
  switch (choice) {
    case 'playfair':
      return '"Playfair Display", Georgia, serif';
    case 'dm-sans':
      return '"DM Sans", ui-sans-serif, sans-serif';
    case 'mono':
      return '"JetBrains Mono", ui-monospace, monospace';
    case 'jakarta':
    default:
      return '"Plus Jakarta Sans", ui-sans-serif, sans-serif';
  }
}

function EmblemMark({
  emblem,
  color,
  size = 28,
}: {
  emblem: EmblemId;
  color: string;
  size?: number;
}) {
  if (emblem === 'none') return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {emblem === 'chevron' && (
        <>
          <path d="M5 9L16 15L27 9" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 16L16 22L27 16" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
          <path d="M9 23L16 27L23 23" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.45" />
        </>
      )}
      {emblem === 'hexagon' && (
        <>
          <polygon points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5" stroke={color} strokeWidth="2.2" />
          <polygon points="16,9 22,12.5 22,19.5 16,23 10,19.5 10,12.5" fill={color} opacity="0.85" />
        </>
      )}
      {emblem === 'pillar' && (
        <>
          <rect x="6" y="5" width="20" height="3" rx="1" fill={color} />
          <rect x="9" y="10" width="3" height="13" fill={color} />
          <rect x="14.5" y="10" width="3" height="13" fill={color} />
          <rect x="20" y="10" width="3" height="13" fill={color} />
          <rect x="5" y="25" width="22" height="3" rx="1" fill={color} />
        </>
      )}
      {emblem === 'leaf' && (
        <>
          <path d="M7 25C7 14 14 7 25 7C25 18 18 25 7 25Z" stroke={color} strokeWidth="2.2" fill={color} fillOpacity="0.16" />
          <path d="M7 25L19 13" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {emblem === 'grid' && (
        <>
          <rect x="5" y="5" width="9" height="9" stroke={color} strokeWidth="2" />
          <rect x="18" y="5" width="9" height="9" fill={color} />
          <rect x="5" y="18" width="9" height="9" fill={color} opacity="0.45" />
          <rect x="18" y="18" width="9" height="9" stroke={color} strokeWidth="2" />
        </>
      )}
      {emblem === 'diamond' && (
        <>
          <polygon points="16,4 28,16 16,28 4,16" stroke={color} strokeWidth="2.2" />
          <rect x="13" y="13" width="6" height="6" fill={color} />
        </>
      )}
    </svg>
  );
}

export function DesignCanvas({
  design,
  side = 'front',
  showGuides = false,
  compact = false,
  roundedCorners = false,
  className = '',
}: DesignCanvasProps) {
  const fontStack = resolveFontStack(design.fontFamily);
  const isCentered = design.alignment === 'center' || design.layout === 'centered-crest';

  // If the user uploaded a complete artwork file on PDP / Studio
  if (design.uploadedArtworkUrl) {
    return (
      <div
        className={`relative overflow-hidden border border-[#D8DEE6] bg-white shadow-sm ${
          roundedCorners ? 'rounded-2xl' : 'rounded-sm'
        } ${compact ? 'aspect-[1.75/1]' : 'aspect-[1.75/1] w-full'} ${className}`}
      >
        <img
          src={design.uploadedArtworkUrl}
          alt={design.uploadedArtworkName || 'Uploaded print artwork'}
          className="h-full w-full object-contain bg-[#F8FAFC]"
        />
        {showGuides && (
          <div className="pointer-events-none absolute inset-3 border border-dashed border-[#0061B0]/65" />
        )}
      </div>
    );
  }

  // Stamp layout preview
  if (design.format === 'stamp') {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden border border-[#D8DEE6] bg-white shadow-sm ${
          compact ? 'aspect-[1.75/1] p-3' : 'aspect-[1.75/1] w-full p-8'
        } ${className}`}
        style={{ fontFamily: fontStack }}
      >
        <div
          className={`flex w-full max-w-[88%] flex-col items-center justify-center border-2 px-4 text-center ${
            compact ? 'py-2' : 'py-5'
          }`}
          style={{ borderColor: design.primaryColor, color: design.primaryColor }}
        >
          <div className="w-full border border-current px-3 py-2">
            <div className={`${compact ? 'text-[9px]' : 'text-lg'} font-bold tracking-wider uppercase`}>
              {side === 'front' ? design.companyName : design.backHeadline}
            </div>
            <div className={`${compact ? 'mt-0.5 text-[6.5px]' : 'mt-1 text-xs'} opacity-85`}>
              {side === 'front' ? design.tagline : design.backSubtext}
            </div>
            {side === 'front' && (
              <>
                <div className={`${compact ? 'mt-1.5 text-[7px]' : 'mt-4 text-sm'} font-semibold`}>
                  {design.personName}
                </div>
                <div className={`${compact ? 'text-[6px]' : 'text-xs'} opacity-80`}>
                  {design.jobTitle}
                </div>
              </>
            )}
          </div>
        </div>
        {showGuides && (
          <div className="pointer-events-none absolute inset-3 border border-dashed border-emerald-600/70" />
        )}
      </div>
    );
  }

  // Polo Chest Mockup preview
  if (design.format === 'polo') {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden border border-[#D8DEE6] shadow-sm ${
          compact ? 'aspect-[1.75/1] p-3' : 'aspect-[1.75/1] w-full p-8'
        } ${className}`}
        style={{
          backgroundColor: design.backgroundColor,
          color: design.textColor,
          fontFamily: fontStack,
        }}
      >
        {/* Subtle pique fabric weave pattern */}
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.45) 0.75px, transparent 0.75px)',
            backgroundSize: '8px 8px',
          }}
        />
        <div className="relative z-10 flex flex-col items-center text-center">
          {design.customLogoDataUrl ? (
            <img
              src={design.customLogoDataUrl}
              alt="Custom uploaded brand logo"
              className={`${compact ? 'h-6 w-6' : 'h-14 w-14'} object-contain`}
            />
          ) : (
            <EmblemMark
              emblem={design.emblem}
              color={design.accentColor}
              size={compact ? 22 : 48}
            />
          )}
          <div
            className={`${compact ? 'mt-1 text-[9px]' : 'mt-3 text-2xl'} font-bold tracking-tight`}
          >
            {side === 'front' ? design.companyName : design.backHeadline}
          </div>
          <div
            className={`${compact ? 'text-[6.5px]' : 'mt-1 text-sm'} opacity-80`}
          >
            {side === 'front' ? design.tagline : design.backSubtext}
          </div>
          {!compact && (
            <div className="mt-4 text-[11px] tracking-wide opacity-65">
              {side === 'front'
                ? 'Left-Chest Embroidery Proof (80 × 50 mm)'
                : 'Upper-Back Brand Imprint Proof (220 × 80 mm)'}
            </div>
          )}
        </div>
        {showGuides && (
          <div className="pointer-events-none absolute inset-5 border border-dashed border-sky-300/75" />
        )}
      </div>
    );
  }

  // Letterhead or Vertical Poster format
  if (design.format === 'letterhead' || design.format === 'poster') {
    const isPoster = design.format === 'poster';
    return (
      <div
        className={`relative flex flex-col justify-between overflow-hidden border border-[#D8DEE6] shadow-sm ${
          compact ? 'aspect-[1.75/1] p-3' : 'aspect-[4/3] w-full p-7'
        } ${className}`}
        style={{
          backgroundColor: design.backgroundColor,
          color: design.textColor,
          fontFamily: fontStack,
        }}
      >
        {/* Top brand band */}
        <div>
          <div
            className={`flex items-center justify-between border-b pb-2.5 ${
              isPoster ? 'rounded-sm p-3 text-white' : ''
            }`}
            style={{
              borderColor: isPoster ? 'transparent' : `${design.primaryColor}33`,
              backgroundColor: isPoster ? design.primaryColor : 'transparent',
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {design.customLogoDataUrl ? (
                <img
                  src={design.customLogoDataUrl}
                  alt="Company logo"
                  className={`${compact ? 'h-5 w-5' : 'h-9 w-9'} object-contain`}
                />
              ) : (
                <EmblemMark
                  emblem={design.emblem}
                  color={isPoster ? '#FFFFFF' : design.primaryColor}
                  size={compact ? 18 : 30}
                />
              )}
              <div className="min-w-0">
                <div className={`truncate font-bold ${compact ? 'text-[9px]' : 'text-lg'}`}>
                  {design.companyName}
                </div>
                <div
                  className={`truncate ${compact ? 'text-[6px]' : 'text-xs'} ${
                    isPoster ? 'text-white/85' : 'opacity-70'
                  }`}
                >
                  {design.tagline}
                </div>
              </div>
            </div>
            {!compact && (
              <div
                className={`text-right text-[11px] ${isPoster ? 'text-white/90' : 'opacity-70'}`}
              >
                <div>{design.phone}</div>
                <div>{design.website}</div>
              </div>
            )}
          </div>

          {/* Body content preview */}
          {isPoster ? (
            <div className={`${compact ? 'mt-2' : 'mt-6'} space-y-2`}>
              <div
                className={`font-bold leading-tight ${compact ? 'text-[10px]' : 'text-2xl'}`}
                style={{ color: design.primaryColor }}
              >
                {side === 'front' ? design.tagline : design.backHeadline}
              </div>
              <div className={`${compact ? 'text-[7px]' : 'text-sm'} opacity-85`}>
                {side === 'front' ? design.jobTitle : design.backSubtext}
              </div>
              {!compact && (
                <div
                  className="mt-4 inline-block rounded px-3.5 py-1.5 text-xs font-semibold text-white"
                  style={{ backgroundColor: design.accentColor }}
                >
                  {design.personName} · {design.phone}
                </div>
              )}
            </div>
          ) : (
            <div className={`${compact ? 'mt-2 space-y-1' : 'mt-5 space-y-2.5'} opacity-35`}>
              <div className="h-2 w-1/3 rounded bg-current" />
              <div className="h-1.5 w-full rounded bg-current" />
              <div className="h-1.5 w-5/6 rounded bg-current" />
              {!compact && (
                <>
                  <div className="h-1.5 w-11/12 rounded bg-current" />
                  <div className="h-1.5 w-2/3 rounded bg-current" />
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer details */}
        <div
          className={`flex items-center justify-between border-t pt-2 ${
            compact ? 'text-[5.5px]' : 'text-[11px]'
          } opacity-75`}
          style={{ borderColor: `${design.primaryColor}30` }}
        >
          <span className="truncate">{design.address}</span>
          <span className="shrink-0 pl-2">{design.email}</span>
        </div>

        {showGuides && (
          <div className="pointer-events-none absolute inset-3 border border-dashed border-[#0061B0]/65" />
        )}
      </div>
    );
  }

  // Standard Business Visiting Card & Packaging Label Renderer (Front / Back)
  const logoElement = design.customLogoDataUrl ? (
    <img
      src={design.customLogoDataUrl}
      alt="Uploaded company logo"
      className={`${compact ? 'h-5 w-5' : 'h-10 w-10'} object-contain shrink-0`}
    />
  ) : (
    <EmblemMark
      emblem={design.emblem}
      color={design.primaryColor}
      size={compact ? 18 : 34}
    />
  );

  return (
    <div
      data-testid={compact ? undefined : 'design-studio-canvas'}
      className={`relative overflow-hidden border border-[#D4DAE3] shadow-sm transition-colors duration-150 ${
        roundedCorners ? 'rounded-2xl' : 'rounded-sm'
      } ${compact ? 'aspect-[1.75/1]' : 'aspect-[1.75/1] w-full'} ${className}`}
      style={{
        backgroundColor: design.backgroundColor,
        color: design.textColor,
        fontFamily: fontStack,
      }}
    >
      {/* Layout structural accents */}
      {design.layout === 'modern-band' && (
        <div
          className="pointer-events-none absolute inset-y-0 left-0"
          style={{
            width: compact ? '6px' : '14px',
            backgroundColor: design.primaryColor,
          }}
        />
      )}

      {design.layout === 'editorial-split' && (
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-[34%]"
          style={{
            backgroundColor: design.primaryColor,
            opacity: 0.08,
          }}
        />
      )}

      {design.layout === 'geometric-corner' && (
        <svg
          viewBox="0 0 120 120"
          className="pointer-events-none absolute -top-2 -right-2 h-24 w-24 opacity-15"
          aria-hidden="true"
        >
          <path d="M120 0L120 120L0 0Z" fill={design.primaryColor} />
        </svg>
      )}

      {design.layout === 'executive-dark' && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0"
          style={{
            height: compact ? '3px' : '5px',
            backgroundColor: design.primaryColor,
          }}
        />
      )}

      {/* Print bleed & safe-area guides (when toggled on in Studio) */}
      {showGuides && !compact && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 border border-dashed border-rose-500/70"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-5 border border-dashed border-emerald-600/70"
          />
          <span className="pointer-events-none absolute top-2.5 right-3 font-mono text-[9px] font-medium text-rose-600 bg-white/85 px-1">
            Trim 89×51mm
          </span>
          <span className="pointer-events-none absolute bottom-5.5 right-6 font-mono text-[9px] font-medium text-emerald-700 bg-white/85 px-1">
            Safe Area
          </span>
        </>
      )}

      {/* Card Content — Back Side */}
      {side === 'back' ? (
        <div
          className={`relative z-10 flex h-full w-full flex-col items-center justify-center text-center ${
            compact ? 'p-3' : 'p-8'
          }`}
        >
          {logoElement}
          <div
            className={`font-bold tracking-tight ${compact ? 'mt-1.5 text-[10px]' : 'mt-3 text-2xl'}`}
            style={{ color: design.layout === 'executive-dark' ? '#FFFFFF' : design.textColor }}
          >
            {design.backHeadline || design.companyName}
          </div>
          <div
            className={`${compact ? 'mt-0.5 text-[6.5px]' : 'mt-1.5 text-sm'} max-w-[80%] opacity-75`}
          >
            {design.backSubtext || design.tagline}
          </div>
          <div
            className={`${compact ? 'mt-1.5 text-[6px]' : 'mt-4 text-xs'} font-medium`}
            style={{ color: design.primaryColor }}
          >
            {design.website}
          </div>
        </div>
      ) : (
        /* Card Content — Front Side */
        <div
          className={`relative z-10 flex h-full w-full flex-col justify-between ${
            compact
              ? design.layout === 'modern-band'
                ? 'py-2.5 pr-3 pl-4'
                : 'p-3'
              : design.layout === 'modern-band'
                ? 'py-7 pr-8 pl-10'
                : 'p-7'
          } ${isCentered ? 'items-center text-center' : 'items-start text-left'}`}
        >
          {/* Brand header row */}
          <div
            className={`flex items-center gap-2.5 ${
              isCentered ? 'flex-col gap-1.5' : 'flex-row'
            }`}
          >
            {logoElement}
            <div className="min-w-0">
              <div
                className={`font-bold leading-tight tracking-tight ${
                  compact ? 'text-[10px]' : 'text-xl'
                }`}
              >
                {design.companyName}
              </div>
              {design.tagline && (
                <div
                  className={`leading-snug opacity-75 ${
                    compact ? 'text-[6.5px]' : 'text-xs mt-0.5'
                  }`}
                >
                  {design.tagline}
                </div>
              )}
            </div>
          </div>

          {/* Person + Contact details */}
          <div className={`w-full ${isCentered ? 'text-center' : 'text-left'}`}>
            <div
              className={`font-semibold leading-tight ${
                compact ? 'text-[8.5px]' : 'text-base'
              }`}
              style={{ color: design.primaryColor }}
            >
              {design.personName}
            </div>
            <div
              className={`opacity-80 ${compact ? 'text-[6px]' : 'text-xs mt-0.5'}`}
            >
              {design.jobTitle}
            </div>

            <div
              className={`border-t ${
                compact ? 'mt-1.5 pt-1 text-[5.5px] space-y-0.5' : 'mt-3.5 pt-3 text-[11px] space-y-1'
              }`}
              style={{ borderColor: `${design.textColor}22` }}
            >
              <div
                className={`flex flex-wrap gap-x-3 gap-y-0.5 ${
                  isCentered ? 'justify-center' : 'justify-start'
                }`}
              >
                <span>{design.phone}</span>
                <span>{design.email}</span>
                {!compact && <span>{design.website}</span>}
              </div>
              {design.address && (
                <div className="truncate opacity-75">{design.address}</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
