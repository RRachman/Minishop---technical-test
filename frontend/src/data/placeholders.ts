const svgContent = `
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400" fill="none">
  <rect width="600" height="400" fill="#f1f5f9"/>
  <rect x="260" y="148" width="80" height="68" rx="8" stroke="#94a3b8" stroke-width="3"/>
  <path d="M260 170H340M284 148V170M316 148V170" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
  <text x="300" y="252" text-anchor="middle" fill="#64748b" font-family="system-ui, sans-serif" font-size="16" font-weight="500">
    MiniShop Product
  </text>
</svg>
`.trim();

export const PRODUCT_PLACEHOLDER_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(svgContent)}`;
