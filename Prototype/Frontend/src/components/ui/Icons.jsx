import React from 'react';

/**
 * BioSetu AI — Custom Crisp SVG Badges & Icons
 * Designed with earthy, rural cooperative aesthetics:
 * Organic forest green (#1E4D2B), harvest amber (#B45309), warm stone (#78716C).
 * No gradients, no glassmorphism, no futuristic neon AI slop.
 */

export function BioSetuLogoMark({ className = 'w-10 h-10' }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Background circular badge */}
      <circle cx="20" cy="20" r="19" fill="#13311D" stroke="#D6CFC2" strokeWidth="1" strokeOpacity="0.3" />

      {/* Circular backhaul return loop arc (bio-slurry backhaul arrow) */}
      <path
        d="M 33 20 A 13 13 0 1 0 20 33"
        stroke="#F59E0B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Return loop arrow head */}
      <path d="M 23.5 31.5 L 20 33 L 20.8 29.5 Z" fill="#F59E0B" />

      {/* Architectural Bridge Arch ("Setu" spanning farms to plant) */}
      {/* Road deck */}
      <path d="M 7 24 C 12 21, 28 21, 33 24" stroke="#FAF8F5" strokeWidth="2" strokeLinecap="round" />
      {/* Bridge structural under-arch */}
      <path d="M 10 27 C 14 22.2, 26 22.2, 30 27" stroke="#FAF8F5" strokeWidth="1.2" strokeOpacity="0.8" fill="none" />
      {/* Arch vertical supports */}
      <line x1="15" y1="22.5" x2="15" y2="24" stroke="#FAF8F5" strokeWidth="1" strokeOpacity="0.6" />
      <line x1="25" y1="22.5" x2="25" y2="24" stroke="#FAF8F5" strokeWidth="1" strokeOpacity="0.6" />

      {/* Central Botanical Leaf rising through the bridge */}
      <path
        d="M 20 7 C 14.5 11, 15 19, 20 22 C 25 19, 25.5 11, 20 7 Z"
        fill="#FAF8F5"
        fillOpacity="0.95"
      />
      {/* Leaf Central Vein in harvest gold */}
      <path d="M 20 9 L 20 22" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" />
      {/* Side veins */}
      <path d="M 20 13 Q 17.5 12 16.5 13.5" stroke="#F59E0B" strokeWidth="1" strokeLinecap="round" />
      <path d="M 20 16 Q 22.5 15 23.5 16.5" stroke="#F59E0B" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

export function LeafBadge({ className = 'w-5 h-5 text-forest' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  );
}

export function FarmerBadge({ className = 'w-5 h-5 text-forest' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {/* Straw hat brim and crown */}
      <path d="M3 13c1.5-1 4.5-2 9-2s7.5 1 9 2" />
      <path d="M7 11.5c.5-3 2-4.5 5-4.5s4.5 1.5 5 4.5" />
      {/* Face & shoulders */}
      <circle cx="12" cy="14" r="3" />
      <path d="M6 21v-1.5c0-2 2.5-3.5 6-3.5s6 1.5 6 3.5V21" />
    </svg>
  );
}

export function TruckBadge({ className = 'w-5 h-5 text-forest' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 17h2m11 0h4m2-4v4h-2M2 8v9h2m0 0a2.5 2.5 0 1 0 5 0m-5 0h6m5 0a2.5 2.5 0 1 0 5 0" />
      <path d="M2 8h13v9H2z" />
      <path d="M15 10h4l3 3v4h-7v-7z" />
    </svg>
  );
}

export function FactoryBadge({ className = 'w-5 h-5 text-forest' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 20h20" />
      <path d="M4 20V10l5 3V7l6 4v9" />
      <path d="M15 20V4h5v16" />
      <circle cx="17.5" cy="8" r="1" fill="currentColor" />
    </svg>
  );
}

export function RupeeBadge({ className = 'w-5 h-5 text-forest' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3h12M6 8h12M6 13l7.5 8M6 13h4.5a4 4 0 0 0 0-8H6" />
    </svg>
  );
}

export function CheckBadge({ className = 'w-5 h-5 text-forest' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function ShieldCheckBadge({ className = 'w-5 h-5 text-forest' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function ClockBadge({ className = 'w-5 h-5 text-amber-700' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

export function MapPinBadge({ className = 'w-4 h-4 text-stone-500' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function NavigationBadge({ className = 'w-5 h-5 text-white' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="3 11 22 2 13 21 11 13 3 11" />
    </svg>
  );
}

export function LogoutBadge({ className = 'w-4 h-4 text-stone-500' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export function SparkBadge({ className = 'w-4 h-4 text-amber-700' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

export function AlertBadge({ className = 'w-5 h-5 text-amber-700' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

export function PackageBadge({ className = 'w-5 h-5 text-forest' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m16.5 9.4-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}

export function HistoryBadge({ className = 'w-5 h-5 text-forest' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}

export function CalendarBadge({ className = 'w-3.5 h-3.5 text-stone-400' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

export function ScaleBadge({ className = 'w-3.5 h-3.5 text-stone-400' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
      <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
      <path d="M7 21h10" />
      <path d="M12 3v18" />
      <path d="M3 7h18" />
    </svg>
  );
}

export function LockBadge({ className = 'w-4 h-4 text-forest' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

export function EyeBadge({ className = 'w-4 h-4 text-stone-500' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function EyeOffBadge({ className = 'w-4 h-4 text-stone-500' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  );
}

export function UploadCloudBadge({ className = 'w-5 h-5 text-forest' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
      <path d="M12 12v9" />
      <path d="m16 16-4-4-4 4" />
    </svg>
  );
}

export function FileDocBadge({ className = 'w-5 h-5 text-forest' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <line x1="10" y1="9" x2="8" y2="9" />
    </svg>
  );
}

export function TrashBadge({ className = 'w-4 h-4 text-stone-400' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );
}
