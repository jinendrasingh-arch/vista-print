import { useState } from 'react';
import type { Product } from '../types/print';

interface ProductVisualProps {
  product: Product;
  className?: string;
}

export function ProductVisual({ product, className = '' }: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.imageUrl && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden bg-[#F4F5F7] ${className}`}
      >
        <img
          src={product.imageUrl}
          alt={`${product.name} — ${product.materialSummary}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Bespoke high-craft commercial studio vector mockups for additional catalog SKUs
  // (also serves as resilient fallback if an image ever fails to load)
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-[#F1F3F6] ${className}`}
      role="img"
      aria-label={`${product.name} studio print preview`}
    >
      {product.mockupType === 'spot-uv-card' ? (
        <svg viewBox="0 0 400 300" className="h-full w-full">
          <rect width="400" height="300" fill="#ECEFF3" />
          <ellipse cx="205" cy="238" rx="126" ry="18" fill="#0F172A" opacity="0.12" />
          {/* Back card */}
          <g transform="translate(86, 62) rotate(-8)">
            <rect width="210" height="122" rx="6" fill="#FFFFFF" stroke="#D8DEE6" strokeWidth="1" />
            <rect x="20" y="24" width="38" height="4" rx="2" fill="#0061B0" />
            <rect x="20" y="40" width="90" height="8" rx="2" fill="#14181F" />
            <rect x="20" y="56" width="64" height="5" rx="2" fill="#64748B" />
            <rect x="20" y="88" width="110" height="4" rx="2" fill="#94A3B8" />
            <rect x="20" y="98" width="84" height="4" rx="2" fill="#CBD5E1" />
          </g>
          {/* Front velvet dark Spot UV card */}
          <g transform="translate(112, 92) rotate(5)">
            <rect width="214" height="124" rx="6" fill="#14181F" />
            <rect x="0" y="0" width="214" height="124" rx="6" fill="url(#uvSheen)" opacity="0.28" />
            {/* Raised geometric UV crest */}
            <polygon points="44,34 58,42 58,58 44,66 30,58 30,42" fill="none" stroke="#38BDF8" strokeWidth="2.5" />
            <polygon points="44,41 51,45 51,55 44,59 37,55 37,45" fill="#0061B0" />
            <text x="72" y="48" fill="#FFFFFF" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              KINETIX LABS
            </text>
            <text x="72" y="63" fill="#94A3B8" fontSize="7.5" fontFamily="DM Sans, sans-serif">
              RAISED SPOT UV · 400 GSM VELVET
            </text>
            <line x1="28" y1="84" x2="186" y2="84" stroke="#334155" strokeWidth="1" />
            <text x="28" y="102" fill="#E2E8F0" fontSize="8" fontFamily="JetBrains Mono, monospace">
              +91 99001 77234  ·  BENGALURU
            </text>
          </g>
          <defs>
            <linearGradient id="uvSheen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.25" />
            </linearGradient>
          </defs>
        </svg>
      ) : product.mockupType === 'standee' ? (
        <svg viewBox="0 0 400 300" className="h-full w-full">
          <rect width="400" height="300" fill="#EFF1F5" />
          <ellipse cx="200" cy="264" rx="74" ry="9" fill="#0F172A" opacity="0.14" />
          {/* Aluminum roll-up base */}
          <rect x="138" y="246" width="124" height="16" rx="4" fill="#94A3B8" />
          <rect x="144" y="249" width="112" height="5" rx="2" fill="#CBD5E1" />
          {/* Top rail */}
          <rect x="142" y="32" width="116" height="6" rx="2" fill="#64748B" />
          {/* Vertical standee graphic */}
          <rect x="144" y="38" width="112" height="208" fill="#FFFFFF" stroke="#D5DCE4" strokeWidth="1" />
          <rect x="144" y="38" width="112" height="72" fill="#0061B0" />
          <polygon points="164,58 174,52 184,58 184,70 174,76 164,70" fill="#FFFFFF" opacity="0.9" />
          <text x="158" y="96" fill="#FFFFFF" fontSize="10" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            PRAGATI SOLAR
          </text>
          <text x="158" y="132" fill="#14181F" fontSize="11.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            Cut Power
          </text>
          <text x="158" y="147" fill="#14181F" fontSize="11.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            Costs 45%
          </text>
          <rect x="158" y="160" width="84" height="5" rx="2" fill="#CBD5E1" />
          <rect x="158" y="170" width="68" height="5" rx="2" fill="#E2E8F0" />
          <rect x="158" y="180" width="76" height="5" rx="2" fill="#E2E8F0" />
          <rect x="158" y="206" width="84" height="22" rx="4" fill="#14181F" />
          <text x="172" y="220" fill="#FFFFFF" fontSize="7.5" fontWeight="600" fontFamily="DM Sans, sans-serif">
            BOOTH #B-14
          </text>
        </svg>
      ) : product.mockupType === 'brochure' ? (
        <svg viewBox="0 0 400 300" className="h-full w-full">
          <rect width="400" height="300" fill="#EFF1F5" />
          <ellipse cx="200" cy="248" rx="135" ry="14" fill="#0F172A" opacity="0.12" />
          {/* Left panel */}
          <polygon points="78,66 162,54 162,226 78,238" fill="#FFFFFF" stroke="#D5DCE4" strokeWidth="1" />
          <rect x="92" y="84" width="54" height="54" rx="3" fill="#E2E8F0" />
          <rect x="92" y="150" width="52" height="5" rx="2" fill="#14181F" />
          <rect x="92" y="162" width="46" height="4" rx="2" fill="#94A3B8" />
          <rect x="92" y="172" width="40" height="4" rx="2" fill="#CBD5E1" />
          {/* Center panel */}
          <polygon points="162,54 242,66 242,238 162,226" fill="#F8FAFC" stroke="#D5DCE4" strokeWidth="1" />
          <rect x="176" y="78" width="52" height="6" rx="2" fill="#0061B0" />
          <rect x="176" y="92" width="48" height="4" rx="2" fill="#64748B" />
          <rect x="176" y="102" width="52" height="4" rx="2" fill="#94A3B8" />
          <rect x="176" y="122" width="52" height="42" rx="3" fill="#0061B0" opacity="0.12" />
          <rect x="176" y="176" width="46" height="4" rx="2" fill="#64748B" />
          <rect x="176" y="186" width="50" height="4" rx="2" fill="#94A3B8" />
          {/* Right cover panel */}
          <polygon points="242,66 324,54 324,226 242,238" fill="#00529B" stroke="#004480" strokeWidth="1" />
          <text x="256" y="108" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            2026
          </text>
          <text x="256" y="124" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            CATALOG
          </text>
          <rect x="256" y="138" width="32" height="3" rx="1.5" fill="#38BDF8" />
          <text x="256" y="206" fill="#DBEAFE" fontSize="7" fontFamily="DM Sans, sans-serif">
            170 GSM SILK TRI-FOLD
          </text>
        </svg>
      ) : (
        <div className="flex flex-col items-center justify-center p-6 text-center">
          <div className="text-xs font-medium tracking-wide text-[#525B69] uppercase">
            {product.categoryLabel}
          </div>
          <div className="mt-1 font-display text-base font-semibold text-[#14181F]">
            {product.name}
          </div>
        </div>
      )}
    </div>
  );
}
