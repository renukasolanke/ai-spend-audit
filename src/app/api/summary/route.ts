import { NextRequest, NextResponse } from "next/server";

// The full prompt is documented in PROMPTS.md
const SYSTEM_PROMPT = `You are a financial advisor specializing in AI tool spend optimization for startups. 
Write a concise, personalized ~100-word summary paragraph for a startup's AI spend audit. 
Be direct, specific, and actionable. Reference actual tool names and dollar amounts from the audit data.
Tone: professional but friendly, like a smart friend who works in finance.
Do NOT use markdown formatting, bullet points, or headers — write a single flowing paragraph.
If savings are significant (>$500/mo), mention that Credex discounted credits could save even more.
If spend is already optimal, acknowledge it positively.`;

function buildUserPrompt(auditData: AuditData): string {
  const toolLines = auditData.recommendations
    .map(
      (r) =>
        `- ${r.toolName} (${r.currentPlan}): spending $${r.currentSpend}/mo, ${r.status === "optimal" ? "optimal" : `could save $${r.savings}/mo by: ${r.recommendedAction}`}`
    )
    .join("\n");

  return `Audit results for a ${auditData.teamSize}-person team (primary use: ${auditData.useCase}):

Tools:
${toolLines}

Total current spend: $${auditData.totalCurrentSpend}/mo
Total potential savings: $${auditData.totalMonthlySavings}/mo ($${auditData.totalAnnualSavings}/year)
Savings tier: ${auditData.savingsTier}

Write a ~100-word personalized summary paragraph.`;
}

interface AuditRecommendation {
  toolName: string;
  currentPlan: string;
  currentSpend: number;
  savings: number;
  status: string;
  recommendedAction: string;
}

interface AuditData {
  recommendations: AuditRecommendation[];
  totalCurrentSpend: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  savingsTier: string;
  teamSize: number;
  useCase: string;
}

function generateFallbackSummary(auditData: AuditData): string {
  const { totalMonthlySavings, totalAnnualSavings, savingsTier, teamSize, useCase, recommendations } = auditData;

  if (savingsTier === "optimal" || totalMonthlySavings <= 0) {
    return `Your ${teamSize}-person team's AI tool stack is well-optimized for ${useCase}. You're on appropriate plans across ${recommendations.length} tool${recommendations.length > 1 ? "s" : ""}, and there are no significant savings opportunities right now. We'll keep monitoring pricing changes across all major AI tools and notify you if new optimization opportunities arise for your specific stack.`;
  }

  const topSaving = recommendations
    .filter((r) => r.savings > 0)
    .sort((a, b) => b.savings - a.savings)[0];

  const savingsWord = savingsTier === "high" ? "significant" : "meaningful";

  let summary = `Your ${teamSize}-person team has ${savingsWord} optimization opportunities across your AI tool stack. `;

  if (topSaving) {
    summary += `The biggest opportunity is ${topSaving.toolName}: ${topSaving.recommendedAction.toLowerCase()}, which alone saves $${topSaving.savings.toFixed(0)}/mo. `;
  }

  summary += `In total, you could save $${totalMonthlySavings.toFixed(0)}/mo ($${totalAnnualSavings.toFixed(0)}/year) by implementing these recommendations. `;

  if (savingsTier === "high") {
    summary += `With savings this substantial, Credex's discounted AI infrastructure credits could unlock even more value for your team.`;
  } else {
    summary += `These are straightforward changes that won't impact your team's productivity.`;
  }

  return summary;
}

export async function POST(req: NextRequest) {
  try {
    const auditData: AuditData = await req.json();

    // Try Anthropic API first
    if (process.env.ANTHROPIC_API_KEY) {
      try {
        const response = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": process.env.ANTHROPIC_API_KEY,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: "claude-haiku-4-5-20250501",
            max_tokens: 300,
            system: SYSTEM_PROMPT,
            messages: [
              {
                role: "user",
                content: buildUserPrompt(auditData),
              },
            ],
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const summary =
            data.content?.[0]?.text || generateFallbackSummary(auditData);
          return NextResponse.json({ summary, source: "ai" });
        }

        console.warn("Anthropic API returned non-OK:", response.status);
      } catch (apiErr) {
        console.warn("Anthropic API call failed:", apiErr);
      }
    }

    // Fallback to template-based summary
    const summary = generateFallbackSummary(auditData);
    return NextResponse.json({ summary, source: "template" });
  } catch (err) {
    console.error("Summary API error:", err);
    const fallback =
      "We analyzed your AI tool stack and found optimization opportunities. Review the detailed breakdown above for specific recommendations on each tool.";
    return NextResponse.json({ summary: fallback, source: "fallback" });
  }
}
