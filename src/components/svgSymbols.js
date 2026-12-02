/**
 * Crisp IEEE/ANSI SVG Symbols for Logic Gates & Circuit Elements
 */

export function renderGateGlyphMarkup(type, width = 64, height = 38, active = false) {
  const stroke = active ? '#0284c7' : '#334155';
  const fill = active ? '#e0f2fe' : '#ffffff';

  switch (type) {
    case 'NOT':
      return `<svg viewBox="0 0 64 40" width="${width}" height="${height}" aria-hidden="true">
        <line x1="2" y1="20" x2="14" y2="20" stroke="${stroke}" stroke-width="2"/>
        <polygon points="14,6 44,20 14,34" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="48" cy="20" r="4" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <line x1="52" y1="20" x2="62" y2="20" stroke="${stroke}" stroke-width="2"/>
      </svg>`;
    case 'AND':
      return `<svg viewBox="0 0 64 40" width="${width}" height="${height}" aria-hidden="true">
        <line x1="2" y1="12" x2="14" y2="12" stroke="${stroke}" stroke-width="2"/>
        <line x1="2" y1="28" x2="14" y2="28" stroke="${stroke}" stroke-width="2"/>
        <path d="M14,6 L32,6 A14,14 0 0,1 32,34 L14,34 Z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <line x1="46" y1="20" x2="62" y2="20" stroke="${stroke}" stroke-width="2"/>
      </svg>`;
    case 'NAND':
      return `<svg viewBox="0 0 64 40" width="${width}" height="${height}" aria-hidden="true">
        <line x1="2" y1="12" x2="12" y2="12" stroke="${stroke}" stroke-width="2"/>
        <line x1="2" y1="28" x2="12" y2="28" stroke="${stroke}" stroke-width="2"/>
        <path d="M12,6 L28,6 A14,14 0 0,1 28,34 L12,34 Z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="46" cy="20" r="4" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <line x1="50" y1="20" x2="62" y2="20" stroke="${stroke}" stroke-width="2"/>
      </svg>`;
    case 'OR':
      return `<svg viewBox="0 0 64 40" width="${width}" height="${height}" aria-hidden="true">
        <line x1="2" y1="12" x2="16" y2="12" stroke="${stroke}" stroke-width="2"/>
        <line x1="2" y1="28" x2="16" y2="28" stroke="${stroke}" stroke-width="2"/>
        <path d="M12,6 C18,14 18,26 12,34 L28,34 C38,34 45,28 49,20 C45,12 38,6 28,6 Z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <line x1="49" y1="20" x2="62" y2="20" stroke="${stroke}" stroke-width="2"/>
      </svg>`;
    case 'NOR':
      return `<svg viewBox="0 0 64 40" width="${width}" height="${height}" aria-hidden="true">
        <line x1="2" y1="12" x2="14" y2="12" stroke="${stroke}" stroke-width="2"/>
        <line x1="2" y1="28" x2="14" y2="28" stroke="${stroke}" stroke-width="2"/>
        <path d="M10,6 C16,14 16,26 10,34 L25,34 C35,34 42,28 45,20 C42,12 35,6 25,6 Z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="49" cy="20" r="4" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <line x1="53" y1="20" x2="62" y2="20" stroke="${stroke}" stroke-width="2"/>
      </svg>`;
    case 'XOR':
      return `<svg viewBox="0 0 64 40" width="${width}" height="${height}" aria-hidden="true">
        <line x1="2" y1="12" x2="14" y2="12" stroke="${stroke}" stroke-width="2"/>
        <line x1="2" y1="28" x2="14" y2="28" stroke="${stroke}" stroke-width="2"/>
        <path d="M9,6 C15,14 15,26 9,34" fill="none" stroke="${stroke}" stroke-width="2"/>
        <path d="M15,6 C21,14 21,26 15,34 L30,34 C40,34 46,28 50,20 C46,12 40,6 30,6 Z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <line x1="50" y1="20" x2="62" y2="20" stroke="${stroke}" stroke-width="2"/>
      </svg>`;
    case 'XNOR':
      return `<svg viewBox="0 0 64 40" width="${width}" height="${height}" aria-hidden="true">
        <line x1="2" y1="12" x2="12" y2="12" stroke="${stroke}" stroke-width="2"/>
        <line x1="2" y1="28" x2="12" y2="28" stroke="${stroke}" stroke-width="2"/>
        <path d="M8,6 C14,14 14,26 8,34" fill="none" stroke="${stroke}" stroke-width="2"/>
        <path d="M14,6 C20,14 20,26 14,34 L27,34 C36,34 42,28 45,20 C42,12 36,6 27,6 Z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="49" cy="20" r="4" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <line x1="53" y1="20" x2="62" y2="20" stroke="${stroke}" stroke-width="2"/>
      </svg>`;
    case 'INPUT':
      return `<svg viewBox="0 0 64 40" width="${width}" height="${height}" aria-hidden="true">
        <rect x="8" y="8" width="38" height="24" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <text x="27" y="25" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600" fill="${stroke}">0/1</text>
        <line x1="46" y1="20" x2="60" y2="20" stroke="${stroke}" stroke-width="2"/>
      </svg>`;
    case 'OUTPUT':
      return `<svg viewBox="0 0 64 40" width="${width}" height="${height}" aria-hidden="true">
        <line x1="4" y1="20" x2="18" y2="20" stroke="${stroke}" stroke-width="2"/>
        <circle cx="34" cy="20" r="14" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <circle cx="34" cy="20" r="6" fill="${stroke}"/>
      </svg>`;
    case 'CLOCK':
      return `<svg viewBox="0 0 64 40" width="${width}" height="${height}" aria-hidden="true">
        <rect x="8" y="8" width="40" height="24" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <polyline points="14,26 22,26 22,14 32,14 32,26 42,26" fill="none" stroke="${stroke}" stroke-width="2"/>
        <line x1="48" y1="20" x2="60" y2="20" stroke="${stroke}" stroke-width="2"/>
      </svg>`;
    default:
      return `<svg viewBox="0 0 64 40" width="${width}" height="${height}" aria-hidden="true">
        <rect x="10" y="6" width="44" height="28" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <text x="32" y="24" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="600" fill="${stroke}">${type.slice(0, 4)}</text>
      </svg>`;
  }
}
