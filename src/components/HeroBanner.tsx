"use client";

/**
 * Hero banner with sports + charity iconography.
 * Uses simple geometric SVG shapes — sports balls with hearts/hands motifs.
 */
export default function HeroBanner() {
  return (
    <div className="relative overflow-hidden bg-gray-900 text-white py-14 px-4">
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-[0.06] pointer-events-none">
        {/* Scattered sports icons */}
        <svg className="absolute top-2 left-[5%] w-16 h-16 rotate-12" viewBox="0 0 48 48" fill="currentColor">
          <circle cx="24" cy="24" r="22" stroke="currentColor" strokeWidth="2" fill="none"/>
          <path d="M2 24h44M24 2v44" stroke="currentColor" strokeWidth="1.5" fill="none"/>
          <path d="M6 8c6 6 10 10 10 16s-4 10-10 16" stroke="currentColor" strokeWidth="1.5" fill="none"/>
        </svg>
        <svg className="absolute top-6 right-[8%] w-14 h-14 -rotate-6" viewBox="0 0 48 48" fill="currentColor">
          <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="2" fill="none"/>
          <path d="M8 18c10 0 22 0 32 0M8 30c10 0 22 0 32 0" stroke="currentColor" strokeWidth="1.5" fill="none"/>
          <path d="M16 6c-2 10-2 22 0 36M32 6c2 10 2 22 0 36" stroke="currentColor" strokeWidth="1.5" fill="none"/>
        </svg>
        <svg className="absolute bottom-4 left-[15%] w-12 h-12 rotate-45" viewBox="0 0 48 48" fill="currentColor">
          <ellipse cx="24" cy="20" rx="14" ry="18" stroke="currentColor" strokeWidth="2" fill="none"/>
          <path d="M10 20h28" stroke="currentColor" strokeWidth="1.5" fill="none"/>
        </svg>
        <svg className="absolute bottom-6 right-[12%] w-10 h-10 -rotate-12" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M24 8c-4-6-14-6-14 2 0 12 14 22 14 22s14-10 14-22c0-8-10-8-14-2z"/>
        </svg>
        <svg className="absolute top-10 left-[40%] w-8 h-8" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 40V22l10-12 10 12v18"/>
          <path d="M20 40v-10h8v10"/>
        </svg>
        <svg className="absolute bottom-2 left-[55%] w-12 h-12 rotate-6" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="24" cy="24" r="20"/>
          <path d="M24 4v40M4 24h40"/>
        </svg>
        <svg className="absolute top-4 left-[70%] w-10 h-10" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M24 8c-4-6-14-6-14 2 0 12 14 22 14 22s14-10 14-22c0-8-10-8-14-2z"/>
        </svg>
        <svg className="absolute bottom-8 left-[30%] w-8 h-8 rotate-20" viewBox="0 0 48 48" fill="currentColor" opacity="0.5">
          <path d="M16 36l-6 8h28l-6-8M18 36V20M30 36V20M12 20h24l-6-12H18z"/>
        </svg>
      </div>

      {/* Main content */}
      <div className="max-w-2xl mx-auto text-center relative z-10">
        {/* Sport icons row */}
        <div className="flex items-center justify-center gap-3 mb-4 opacity-60">
          <span className="text-2xl">🏀</span>
          <span className="text-lg text-gray-500">+</span>
          <span className="text-2xl">❤️</span>
          <span className="text-lg text-gray-500">+</span>
          <span className="text-2xl">⚾</span>
          <span className="text-lg text-gray-500">+</span>
          <span className="text-2xl">🤝</span>
          <span className="text-lg text-gray-500">+</span>
          <span className="text-2xl">🏈</span>
          <span className="text-lg text-gray-500">=</span>
          <span className="text-2xl">🏆</span>
        </div>

        <h1 className="text-5xl font-black tracking-tight">PropUp</h1>
        <p className="text-gray-400 mt-3 text-lg">
          Prop bets that prop up charities
        </p>

        {/* Subtle tag line */}
        <p className="text-gray-600 mt-2 text-xs tracking-widest uppercase">
          Players perform on the field. Communities benefit off of it.
        </p>
      </div>
    </div>
  );
}
