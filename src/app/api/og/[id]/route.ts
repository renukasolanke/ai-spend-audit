import { NextRequest, NextResponse } from "next/server";
import { auditCache } from "../../../audit/route";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;

  // Try to get audit data
  let savings = 0;
  let toolCount = 0;
  let tier = "low";

  const cached = auditCache.get(id);
  if (cached) {
    savings = cached.totalMonthlySavings;
    toolCount = cached.recommendations.length;
    tier = cached.savingsTier;
  }

  // Generate SVG-based OG image
  const savingsText = savings > 0 ? `$${Math.round(savings)}/mo` : "Optimized";
  const subtitle = savings > 0 ? `${toolCount} tool${toolCount !== 1 ? "s" : ""} audited · ${Math.round(savings * 12)} annual savings` : `${toolCount} tool${toolCount !== 1 ? "s" : ""} audited · Already optimized`;

  const gradientColor = tier === "high" ? "#10b981" : tier === "medium" ? "#3b82f6" : "#8b5cf6";

  const svg = `
    <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#06080f"/>
          <stop offset="100%" style="stop-color:#0c1220"/>
        </linearGradient>
        <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style="stop-color:${gradientColor}"/>
          <stop offset="100%" style="stop-color:#3b82f6"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#bg)"/>
      <rect x="0" y="0" width="1200" height="4" fill="url(#accent)"/>
      <text x="100" y="120" fill="#f1f5f9" font-family="Inter,system-ui,sans-serif" font-size="28" font-weight="700">
        Stack<tspan fill="#3b82f6">Audit</tspan>
      </text>
      <text x="100" y="160" fill="#64748b" font-family="Inter,system-ui,sans-serif" font-size="18">
        Free AI Spend Audit by Credex
      </text>
      <text x="100" y="320" fill="${gradientColor}" font-family="Inter,system-ui,sans-serif" font-size="96" font-weight="800">
        ${savingsText}
      </text>
      <text x="100" y="370" fill="#f1f5f9" font-family="Inter,system-ui,sans-serif" font-size="28" font-weight="600">
        in potential savings found
      </text>
      <text x="100" y="430" fill="#94a3b8" font-family="Inter,system-ui,sans-serif" font-size="22">
        ${subtitle}
      </text>
      <rect x="100" y="500" width="300" height="56" rx="12" fill="url(#accent)"/>
      <text x="175" y="535" fill="white" font-family="Inter,system-ui,sans-serif" font-size="18" font-weight="600">
        Run Your Free Audit →
      </text>
    </svg>
  `;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
