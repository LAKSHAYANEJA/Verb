// Signature Verb capsule wordmark inspired by top-center poster mark
const WORDMARK_SIZES = {
  md: {
    pill: 'w-8 h-3.5 border-[1.75px] px-1',
    dot: 'w-2 h-1.5',
    text: 'text-sm tracking-[0.16em]',
    gap: 'gap-2',
  },
  lg: {
    pill: 'w-11 h-5 border-2 px-1',
    dot: 'w-2.5 h-2',
    text: 'text-xl tracking-[0.18em]',
    gap: 'gap-2.5',
  },
  hero: {
    pill: 'w-14 h-7 sm:w-[4.5rem] sm:h-9 border-[2.5px] px-1.5 shadow-[0_0_24px_rgba(226,244,116,0.28)]',
    dot: 'w-3.5 h-2.5 sm:w-5 sm:h-3.5',
    text: 'text-5xl sm:text-[4.25rem] leading-none tracking-[0.06em]',
    gap: 'gap-3 sm:gap-4',
  },
};

export function VerbWordmark({ className = '', size = 'md', onDark = false }) {
  const cfg = WORDMARK_SIZES[size] || WORDMARK_SIZES.md;
  const textColor = onDark ? 'text-white' : 'text-[var(--text)]';

  return (
    <span className={`inline-flex items-center ${cfg.gap} font-bold uppercase select-none ${textColor} ${className}`}>
      <span
        className={`${cfg.pill} rounded-full border-[#E2F474] bg-[#121213] inline-flex items-center justify-center`}
        aria-hidden="true"
      >
        <span className={`${cfg.dot} rounded-full bg-[#5B5CE6]`} />
      </span>
      <span className={cfg.text}>VERB</span>
    </span>
  );
}

// Subtle organic loop curves behind dark poster stage
export function PosterLoopCurves({ className = '' }) {
  return (
    <svg
      className={`pointer-events-none select-none ${className}`}
      viewBox="0 0 900 900"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
    >
      <path
        d="M-60 220 C 120 40, 290 120, 210 340 C 130 560, -80 650, 140 830"
        stroke="rgba(255,255,255,0.045)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M720 -40 C 560 180, 620 440, 860 520 C 980 560, 820 790, 630 890"
        stroke="rgba(255,255,255,0.045)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <circle cx="450" cy="480" r="240" stroke="rgba(255,255,255,0.03)" strokeWidth="8" />
    </svg>
  );
}

// Acid lime </> speech bubble
export function CodeBubble({ className = '', label = '</>' }) {
  return (
    <div className={`relative inline-flex items-center justify-center bg-[#E2F474] text-[#121213] font-mono font-bold text-lg px-4 py-2.5 rounded-2xl select-none ${className}`}>
      <span>{label}</span>
      <svg className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-3 text-[#E2F474]" viewBox="0 0 16 12" fill="currentColor">
        <path d="M0 0 H16 L8 12 Z" />
      </svg>
    </div>
  );
}

// Crisp white {} speech bubble
export function BracesBubble({ className = '', label = '{}' }) {
  return (
    <div className={`relative inline-flex items-center justify-center bg-white text-[#121213] font-mono font-bold text-lg px-4 py-2.5 rounded-2xl select-none ${className}`}>
      <svg className="absolute top-1/2 -left-2.5 -translate-y-1/2 w-3 h-4 text-white" viewBox="0 0 12 16" fill="currentColor">
        <path d="M12 0 V16 L0 8 Z" />
      </svg>
      <span>{label}</span>
    </div>
  );
}

// Outlined CSS speech bubble
export function CssBubble({ className = '', label = 'CSS' }) {
  return (
    <div className={`relative inline-flex items-center justify-center bg-[#121213] text-white border-[1.5px] border-white font-mono font-semibold text-xs tracking-widest px-3.5 py-2 rounded-xl select-none ${className}`}>
      <span>{label}</span>
      <svg className="absolute -bottom-[9px] left-1/2 -translate-x-1/2 w-4 h-2.5" viewBox="0 0 16 10" fill="none">
        <path d="M1 0 L8 9 L15 0" fill="#121213" stroke="white" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

// Pill password / secret token indicator (***)
export function PasswordPill({ className = '', value = '***' }) {
  return (
    <div className={`inline-flex items-center gap-1.5 px-4 py-1 rounded-full border-[1.5px] border-white/85 text-white font-mono text-sm tracking-widest select-none ${className}`}>
      <span>{value}</span>
    </div>
  );
}

// Warm cream mini browser window with periwinkle top bar and pink [X] box
export function CreamBrowserWindow({ className = '' }) {
  return (
    <div className={`w-44 bg-[#F3EFE0] rounded-lg overflow-hidden shadow-lg select-none ${className}`}>
      <div className="bg-[#5B5CE6] px-2.5 py-1.5 flex items-center gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-white/90" />
        <span className="w-1.5 h-1.5 rounded-full bg-white/50" />
        <span className="w-1.5 h-1.5 rounded-full bg-white/50" />
      </div>
      <div className="p-3 flex items-center gap-2.5">
        <div className="w-11 h-11 bg-[#F49AC1]/40 border-[1.5px] border-[#F49AC1] rounded flex items-center justify-center relative flex-shrink-0">
          <svg className="w-full h-full text-[#F49AC1]" viewBox="0 0 40 40" fill="none">
            <line x1="2" y1="2" x2="38" y2="38" stroke="currentColor" strokeWidth="1.5" />
            <line x1="38" y1="2" x2="2" y2="38" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
        <div className="flex-1 space-y-1.5">
          <div className="h-1.5 w-10 bg-[#121213] rounded-full" />
          <div className="h-1 w-full bg-[#121213]/40 rounded-full" />
          <div className="h-1 w-4/5 bg-[#121213]/40 rounded-full" />
          <div className="h-1 w-3/5 bg-[#121213]/40 rounded-full" />
        </div>
      </div>
    </div>
  );
}

// Solid periwinkle T typography square
export function TypographyTile({ className = '' }) {
  return (
    <div className={`w-10 h-10 bg-[#5B5CE6] rounded-lg flex items-center justify-center text-white font-serif font-bold text-xl select-none ${className}`}>
      T
    </div>
  );
}

// Pink cartoon hand pinching crisp white pointer cursor
export function PinkHandCursor({ className = '' }) {
  return (
    <svg className={className} width="104" height="92" viewBox="0 0 110 96" fill="none" aria-hidden="true">
      {/* Pink hand silhouette */}
      <path
        d="M0 58 C 12 48, 28 32, 37 18 C 40 13, 45 14, 44 21 C 42 29, 36 39, 36 39 C 48 31, 61 28, 65 34 C 68 38, 60 44, 52 46 C 63 44, 72 47, 72 53 C 72 58, 63 60, 56 61 C 62 63, 66 68, 62 73 C 58 78, 43 76, 30 82 L 0 94 Z"
        fill="#F49AC1"
      />
      {/* Crisp white arrow pointer */}
      <path
        d="M52 24 L 68 33 L 59 36 L 62 45 L 57 47 L 54 38 L 48 42 Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

// Acid lime hand holding a periwinkle stylus/pen
export function LimeHandStylus({ className = '' }) {
  return (
    <svg className={className} width="110" height="88" viewBox="0 0 115 90" fill="none" aria-hidden="true">
      {/* Lime wrist & hand */}
      <path
        d="M115 16 L 82 40 C 74 45, 72 52, 76 58 C 80 63, 94 61, 108 55 L 115 52 Z"
        fill="#E2F474"
      />
      <path
        d="M88 46 L 64 56 C 59 58, 61 65, 67 64 L 88 58 Z"
        fill="#E2F474"
      />
      {/* Periwinkle stylus */}
      <path
        d="M42 52 L 115 44 L 115 56 L 42 58 L 28 55 Z"
        fill="#5B5CE6"
      />
      <path d="M28 55 L 42 52 L 42 58 Z" fill="#8B8CF2" />
    </svg>
  );
}

// Thin 8-ray acid lime starburst
export function LimeStarburst({ className = '', size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <g stroke="#E2F474" strokeWidth="1.8" strokeLinecap="round">
        <line x1="32" y1="4" x2="32" y2="60" />
        <line x1="4" y1="32" x2="60" y2="32" />
        <line x1="12" y1="12" x2="52" y2="52" />
        <line x1="52" y1="12" x2="12" y2="52" />
        <line x1="21" y1="7" x2="43" y2="57" />
        <line x1="7" y1="43" x2="57" y2="21" />
      </g>
    </svg>
  );
}

// Bold jagged periwinkle starburst splash
export function PeriwinkleSplash({ className = '', size = 86 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
      <polygon
        points="50,2 59,34 88,16 69,44 98,54 68,62 84,90 55,70 44,98 41,66 12,82 32,56 2,44 34,39 18,12 45,32"
        fill="#5B5CE6"
      />
    </svg>
  );
}

// White/periwinkle minimal gear icon
export function GearIcon({ className = '', size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
        fill="#5B5CE6"
      />
      <path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1.08 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
        fill="white"
      />
      <circle cx="12" cy="12" r="3.5" fill="#5B5CE6" />
    </svg>
  );
}

// Double-check checklist icon
export function ChecklistIcon({ className = '' }) {
  return (
    <svg width="36" height="24" viewBox="0 0 40 28" fill="none" className={className} aria-hidden="true">
      <path d="M2 7 L5.5 10.5 L12 4" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="16" y1="7.5" x2="36" y2="7.5" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M2 20 L5.5 23.5 L12 17" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="16" y1="20.5" x2="36" y2="20.5" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

// 3D pink pyramid accent
export function PinkPyramid({ className = '' }) {
  return (
    <svg width="26" height="22" viewBox="0 0 28 24" fill="none" className={className} aria-hidden="true">
      <polygon points="14,1 27,20 14,23" fill="#E075A5" />
      <polygon points="14,1 14,23 1,19" fill="#F49AC1" />
    </svg>
  );
}

// Dual-tone white/pink ring
export function DualRing({ className = '', size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="verbRingGrad" x1="0" y1="0" x2="0" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F49AC1" />
        </linearGradient>
      </defs>
      <circle cx="22" cy="22" r="16" stroke="url(#verbRingGrad)" strokeWidth="5.5" />
    </svg>
  );
}
