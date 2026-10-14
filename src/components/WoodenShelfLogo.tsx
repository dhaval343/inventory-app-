import React from 'react';

interface WoodenShelfLogoProps {
  className?: string;
  size?: number;
}

export const WoodenShelfLogo: React.FC<WoodenShelfLogoProps> = ({ size = 96, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="4-tier wooden shelf logo"
      role="img"
    >
      <defs>
        {/* Gradient for upright wooden pillars */}
        <linearGradient id="woodPillar" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#78350F" />
          <stop offset="35%" stopColor="#92400E" />
          <stop offset="70%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>

        {/* Gradient for horizontal wooden shelves */}
        <linearGradient id="woodPlankTop" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="40%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>

        {/* Shadow under shelves */}
        <linearGradient id="shelfShadow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(0,0,0,0.35)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </linearGradient>
      </defs>

      {/* Background soft circle highlight */}
      <circle cx="60" cy="60" r="54" fill="rgba(180, 83, 9, 0.08)" stroke="#D97706" strokeWidth="1.5" strokeDasharray="3 3" />

      {/* Left Upright Wood Beam */}
      <rect x="22" y="14" width="7" height="92" rx="2" fill="url(#woodPillar)" />
      {/* Right Upright Wood Beam */}
      <rect x="91" y="14" width="7" height="92" rx="2" fill="url(#woodPillar)" />

      {/* Rear cross-brace struts for authentic wooden carpentry look */}
      <line x1="28" y1="20" x2="92" y2="102" stroke="#B45309" strokeWidth="2" strokeOpacity="0.4" strokeDasharray="4 2" />
      <line x1="92" y1="20" x2="28" y2="102" stroke="#B45309" strokeWidth="2" strokeOpacity="0.4" strokeDasharray="4 2" />

      {/* --- 4 Wooden Tiers (Top to Bottom) --- */}

      {/* Tier 1 (Top Shelf) */}
      <g>
        <rect x="18" y="24" width="84" height="7" rx="2" fill="url(#woodPlankTop)" />
        <rect x="20" y="31" width="80" height="2" fill="url(#shelfShadow)" />
        {/* Tiny decorative sample box on top shelf */}
        <rect x="36" y="17" width="12" height="7" rx="1" fill="#FBBF24" opacity="0.9" />
        <rect x="52" y="18" width="16" height="6" rx="1" fill="#F59E0B" opacity="0.8" />
      </g>

      {/* Tier 2 (Upper Middle Shelf) */}
      <g>
        <rect x="18" y="47" width="84" height="7" rx="2" fill="url(#woodPlankTop)" />
        <rect x="20" y="54" width="80" height="2" fill="url(#shelfShadow)" />
        {/* Sample inventory boxes */}
        <rect x="30" y="38" width="16" height="9" rx="1" fill="#D97706" />
        <rect x="70" y="39" width="18" height="8" rx="1" fill="#92400E" />
      </g>

      {/* Tier 3 (Lower Middle Shelf) */}
      <g>
        <rect x="18" y="70" width="84" height="7" rx="2" fill="url(#woodPlankTop)" />
        <rect x="20" y="77" width="80" height="2" fill="url(#shelfShadow)" />
        {/* Sample storage container */}
        <rect x="42" y="61" width="22" height="9" rx="1" fill="#B45309" />
      </g>

      {/* Tier 4 (Bottom Shelf) */}
      <g>
        <rect x="18" y="93" width="84" height="7" rx="2" fill="url(#woodPlankTop)" />
        <rect x="20" y="100" width="80" height="2" fill="url(#shelfShadow)" />
        {/* Heavy crates on bottom shelf */}
        <rect x="28" y="83" width="20" height="10" rx="1" fill="#78350F" />
        <rect x="54" y="84" width="18" height="9" rx="1" fill="#92400E" />
        <rect x="76" y="85" width="14" height="8" rx="1" fill="#B45309" />
      </g>

      {/* Shelf Feet / Base pads */}
      <rect x="20" y="105" width="11" height="3" rx="1" fill="#451A03" />
      <rect x="89" y="105" width="11" height="3" rx="1" fill="#451A03" />
    </svg>
  );
};
