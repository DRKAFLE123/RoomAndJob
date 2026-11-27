/**
 * Utility to generate high-contrast, branded SVG Data-URI card posters
 * for listings created without photos.
 */

export interface PosterParams {
  category: string;
  title: string;
  price: number | string;
  pricePeriod?: string;
  location: string;
  remarks: string;
  posterName?: string;
  posterType?: 'person' | 'agency';
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text: string, maxCharsPerLine: number = 48, maxLines: number = 3): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    if ((currentLine + ' ' + word).trim().length <= maxCharsPerLine) {
      currentLine = (currentLine + ' ' + word).trim();
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
      if (lines.length >= maxLines - 1) break;
    }
  }

  if (currentLine && lines.length < maxLines) {
    lines.push(currentLine);
  }

  // If there are more words, add ellipsis to the last line
  if (lines.length === maxLines && words.length > 0) {
    const last = lines[lines.length - 1];
    if (!last.endsWith('...')) {
      lines[lines.length - 1] = last.length > maxCharsPerLine - 3 ? last.slice(0, maxCharsPerLine - 3) + '...' : last + '...';
    }
  }

  return lines;
}

export function generatePosterImage(params: PosterParams): string {
  const {
    category,
    title,
    price,
    pricePeriod = 'month',
    location,
    remarks,
    posterName,
    posterType = 'person'
  } = params;

  const formattedPrice = typeof price === 'number' ? `NPR ${price.toLocaleString()}` : price;
  const escapedCategory = escapeXml(category);
  const escapedTitle = escapeXml(title);
  const escapedLocation = escapeXml(location);
  const escapedPosterName = posterName ? escapeXml(posterName) : '';

  // Wrap remarks text into clean readable lines
  const remarkLines = wrapText(remarks, 52, 4);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900">
  <defs>
    <!-- Background Gradient -->
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#052A50" />
      <stop offset="45%" stop-color="#073B70" />
      <stop offset="100%" stop-color="#03162C" />
    </linearGradient>

    <!-- Card Inner Gradient -->
    <linearGradient id="cardGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.12" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.04" />
    </linearGradient>

    <!-- Accent Glow -->
    <radialGradient id="glow" cx="80%" cy="15%" r="60%">
      <stop offset="0%" stop-color="#FF8500" stop-opacity="0.25" />
      <stop offset="100%" stop-color="#FF8500" stop-opacity="0" />
    </radialGradient>
  </defs>

  <!-- Background -->
  <rect width="1200" height="900" fill="url(#bgGrad)" />
  <rect width="1200" height="900" fill="url(#glow)" />

  <!-- Subtle Architectural Grid Accent Lines -->
  <g stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="1.5">
    <line x1="100" y1="0" x2="100" y2="900" />
    <line x1="300" y1="0" x2="300" y2="900" />
    <line x1="600" y1="0" x2="600" y2="900" />
    <line x1="900" y1="0" x2="900" y2="900" />
    <line x1="1100" y1="0" x2="1100" y2="900" />
    <line x1="0" y1="200" x2="1200" y2="200" />
    <line x1="0" y1="450" x2="1200" y2="450" />
    <line x1="0" y1="700" x2="1200" y2="700" />
  </g>

  <!-- TOP BAR: Brand Badge & Price Tag -->
  <!-- Brand Badge (Left) -->
  <g transform="translate(70, 70)">
    <rect x="0" y="0" width="310" height="52" rx="26" fill="#0A3663" stroke="#1E548A" stroke-width="2" />
    <circle cx="28" cy="26" r="14" fill="#1E9E5A" />
    <path d="M22 26 L26 30 L34 22" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    <text x="52" y="33" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="18" letter-spacing="0.5">
      Room<tspan fill="#FF8500">And</tspan>Job Verified
    </text>
  </g>

  <!-- Price Pill (Right) -->
  <g transform="translate(780, 70)">
    <rect x="0" y="0" width="350" height="60" rx="30" fill="#FF8500" />
    <text x="175" y="40" fill="#073B70" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="28" text-anchor="middle">
      ${escapeXml(formattedPrice)} <tspan font-size="18" font-weight="700">/${escapeXml(pricePeriod)}</tspan>
    </text>
  </g>

  <!-- CATEGORY PILL -->
  <g transform="translate(70, 160)">
    <rect x="0" y="0" width="220" height="40" rx="12" fill="#FF8500" fill-opacity="0.2" stroke="#FF8500" stroke-width="1.5" />
    <text x="110" y="26" fill="#FFB055" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="16" text-anchor="middle" letter-spacing="1">
      ${escapedCategory.toUpperCase()}
    </text>
  </g>

  <!-- LISTING TITLE -->
  <text x="70" y="255" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="44" letter-spacing="-0.5">
    ${escapedTitle.length > 40 ? escapedTitle.slice(0, 38) + '...' : escapedTitle}
  </text>

  <!-- LOCATION -->
  <g transform="translate(70, 290)">
    <circle cx="12" cy="12" r="10" fill="#FF8500" />
    <circle cx="12" cy="12" r="4" fill="#FFFFFF" />
    <text x="32" y="19" fill="#94A3B8" font-family="system-ui, -apple-system, sans-serif" font-weight="700" font-size="22">
      ${escapedLocation}
    </text>
  </g>

  <!-- CENTRAL CALLOUT BOX: OWNER'S SPECIAL REMARKS -->
  <g transform="translate(70, 360)">
    <!-- Box Container -->
    <rect x="0" y="0" width="1060" height="360" rx="28" fill="url(#cardGrad)" stroke="#38BDF8" stroke-opacity="0.35" stroke-width="2" />
    
    <!-- Header Ribbon -->
    <rect x="36" y="32" width="420" height="38" rx="19" fill="#0A3663" stroke="#2563EB" stroke-width="1.5" />
    <text x="56" y="57" fill="#60A5FA" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="14" letter-spacing="1.5">
      OWNER'S REMARKS &amp; SPECIAL NOTES
    </text>

    <!-- Poster Identity Chip inside Remarks box -->
    ${escapedPosterName ? `
    <text x="1024" y="57" fill="#94A3B8" font-family="system-ui, -apple-system, sans-serif" font-weight="700" font-size="15" text-anchor="end">
      Posted by: <tspan fill="#FFFFFF" font-weight="900">${escapedPosterName} [${posterType === 'agency' ? 'A' : 'P'}]</tspan>
    </text>
    ` : ''}

    <!-- Quote marks -->
    <text x="36" y="140" fill="#FF8500" font-family="Georgia, serif" font-weight="900" font-size="70" opacity="0.6">“</text>

    <!-- Remarks Text Lines -->
    <g transform="translate(68, 120)">
      ${remarkLines
        .map(
          (line, idx) => `
        <text x="0" y="${idx * 40}" fill="#F8FAFC" font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="24" letter-spacing="0.2">
          ${escapeXml(line)}
        </text>
      `
        )
        .join('')}
    </g>

    <!-- Bottom Note inside box -->
    <line x1="36" y1="290" x2="1024" y2="290" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="1" />
    <text x="36" y="325" fill="#38BDF8" font-family="system-ui, -apple-system, sans-serif" font-weight="700" font-size="15">
      ★ Direct physical visit or WhatsApp contact available for space inspection
    </text>
  </g>

  <!-- BOTTOM FOOTER -->
  <g transform="translate(70, 780)">
    <!-- Photo Notice Badge -->
    <rect x="0" y="0" width="460" height="48" rx="24" fill="#0A284A" stroke="#1E4570" stroke-width="1.5" />
    <circle cx="24" cy="24" r="8" fill="#FF8500" />
    <text x="44" y="30" fill="#E2E8F0" font-family="system-ui, -apple-system, sans-serif" font-weight="700" font-size="16">
      No Photos Attached • Verified Landlord Remarks
    </text>

    <!-- Deal Tagline (Right) -->
    <text x="1060" y="31" fill="#94A3B8" font-family="system-ui, -apple-system, sans-serif" font-weight="700" font-size="16" text-anchor="end">
      Direct Service Fee Model • 100% Direct Owner Contact
    </text>
  </g>

</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
