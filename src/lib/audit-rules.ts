// ============================================================================
// AUDIT ENGINE — Evaluates each tool and produces recommendations
// Uses hardcoded rules (not AI). Knowing when NOT to use AI is the point.
// ============================================================================

import {
  ALL_TOOLS,
  getToolById,
  getPlanById,
  calculatePlanCost,
  type UseCase,
  type ToolPlan,
} from "./pricing-data";

export interface ToolEntry {
  toolId: string;
  planId: string;
  seats: number;
  monthlySpend: number; // user-reported (may differ from calculated)
}

export interface AuditRecommendation {
  toolId: string;
  toolName: string;
  currentPlan: string;
  currentSpend: number;
  seats: number;
  recommendedAction: string;
  recommendedPlan: string | null;
  newSpend: number;
  savings: number;
  reasoning: string;
  status: "overspending" | "can_optimize" | "optimal";
  alternativeToolId?: string;
  alternativeToolName?: string;
}

export interface AuditResult {
  recommendations: AuditRecommendation[];
  totalCurrentSpend: number;
  totalOptimizedSpend: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  savingsTier: "high" | "medium" | "low" | "optimal";
  teamSize: number;
  useCase: UseCase;
}

// ============================================================================
// MAIN AUDIT FUNCTION
// ============================================================================
export function runAudit(
  tools: ToolEntry[],
  teamSize: number,
  useCase: UseCase
): AuditResult {
  const recommendations: AuditRecommendation[] = [];

  for (const entry of tools) {
    const rec = auditSingleTool(entry, teamSize, useCase, tools);
    recommendations.push(rec);
  }

  // Check for cross-tool consolidation opportunities
  const consolidationRecs = checkConsolidation(tools, teamSize, useCase);
  // Merge consolidation insights into existing recommendations
  for (const consRec of consolidationRecs) {
    const existing = recommendations.find(
      (r) => r.toolId === consRec.toolId
    );
    if (existing && consRec.savings > existing.savings) {
      Object.assign(existing, consRec);
    }
  }

  const totalCurrentSpend = recommendations.reduce(
    (sum, r) => sum + r.currentSpend,
    0
  );
  const totalOptimizedSpend = recommendations.reduce(
    (sum, r) => sum + r.newSpend,
    0
  );
  const totalMonthlySavings = totalCurrentSpend - totalOptimizedSpend;
  const totalAnnualSavings = totalMonthlySavings * 12;

  return {
    recommendations,
    totalCurrentSpend,
    totalOptimizedSpend,
    totalMonthlySavings,
    totalAnnualSavings,
    savingsTier: getSavingsTier(totalMonthlySavings),
    teamSize,
    useCase,
  };
}

// ============================================================================
// SINGLE TOOL AUDIT
// ============================================================================
function auditSingleTool(
  entry: ToolEntry,
  teamSize: number,
  useCase: UseCase,
  allTools: ToolEntry[]
): AuditRecommendation {
  const tool = getToolById(entry.toolId);
  const currentPlan = getPlanById(entry.toolId, entry.planId);

  if (!tool || !currentPlan) {
    return {
      toolId: entry.toolId,
      toolName: tool?.toolName ?? entry.toolId,
      currentPlan: currentPlan?.planName ?? entry.planId,
      currentSpend: entry.monthlySpend,
      seats: entry.seats,
      recommendedAction: "Review manually",
      recommendedPlan: null,
      newSpend: entry.monthlySpend,
      savings: 0,
      reasoning: "Unable to evaluate — plan data not found.",
      status: "optimal",
    };
  }

  const currentCost = entry.monthlySpend;
  let bestRec: AuditRecommendation = {
    toolId: entry.toolId,
    toolName: tool.toolName,
    currentPlan: currentPlan.planName,
    currentSpend: currentCost,
    seats: entry.seats,
    recommendedAction: "Keep current plan",
    recommendedPlan: null,
    newSpend: currentCost,
    savings: 0,
    reasoning: `Your ${tool.toolName} ${currentPlan.planName} plan is well-suited for your usage.`,
    status: "optimal",
  };

  // ---- RULE 1: Enterprise plan with small team ----
  if (currentPlan.tier === "enterprise" && teamSize < 20) {
    const teamPlans = tool.plans.filter((p) => p.tier === "team");
    for (const alt of teamPlans) {
      const altCost = calculatePlanCost(alt, entry.seats);
      if (altCost < currentCost) {
        const sav = currentCost - altCost;
        if (sav > bestRec.savings) {
          bestRec = {
            ...bestRec,
            recommendedAction: `Downgrade to ${alt.planName}`,
            recommendedPlan: alt.planId,
            newSpend: altCost,
            savings: sav,
            reasoning: `With ${teamSize} team members, you don't need Enterprise features like SCIM and advanced compliance. ${tool.toolName} ${alt.planName} at $${alt.pricePerSeat}/seat gives you team management, billing, and SSO — saving $${sav.toFixed(0)}/mo.`,
            status: "overspending",
          };
        }
      }
    }
  }

  // ---- RULE 2: Team plan with very small team (<3 users) ----
  if (currentPlan.tier === "team" && entry.seats <= 2) {
    const individualPlans = tool.plans.filter(
      (p) => p.tier === "individual" && p.pricePerSeat > 0
    );
    for (const alt of individualPlans) {
      const altCost = alt.pricePerSeat * entry.seats;
      if (altCost < currentCost) {
        const sav = currentCost - altCost;
        if (sav > bestRec.savings) {
          bestRec = {
            ...bestRec,
            recommendedAction: `Switch to individual ${alt.planName} plans`,
            recommendedPlan: alt.planId,
            newSpend: altCost,
            savings: sav,
            reasoning: `With only ${entry.seats} seat${entry.seats > 1 ? "s" : ""}, the ${currentPlan.planName} team overhead isn't worth it. Individual ${alt.planName} plans at $${alt.pricePerSeat}/each provide the same core features for $${sav.toFixed(0)}/mo less.`,
            status: entry.seats === 1 ? "overspending" : "can_optimize",
          };
        }
      }
    }
  }

  // ---- RULE 3: Overpowered individual plan ----
  if (currentPlan.tier === "individual") {
    const cheaperPlans = tool.plans.filter(
      (p) =>
        p.tier === "individual" &&
        p.pricePerSeat < currentPlan.pricePerSeat &&
        p.pricePerSeat > 0
    );

    for (const alt of cheaperPlans) {
      const altCost = alt.pricePerSeat * entry.seats;
      if (altCost < currentCost) {
        const sav = currentCost - altCost;
        // Only recommend if savings are meaningful (>20% or >$15/mo)
        const savingsPercent = sav / currentCost;
        if (sav > bestRec.savings && (savingsPercent > 0.2 || sav > 15)) {
          bestRec = {
            ...bestRec,
            recommendedAction: `Downgrade to ${alt.planName}`,
            recommendedPlan: alt.planId,
            newSpend: altCost,
            savings: sav,
            reasoning: getDowngradeReasoning(tool.toolName, currentPlan, alt, sav, entry.seats),
            status: savingsPercent > 0.5 ? "overspending" : "can_optimize",
          };
        }
      }
    }
  }

  // ---- RULE 4: Team plan when individuals + cheaper alternative ----
  if (currentPlan.tier === "team" && entry.seats >= 3) {
    const cheaperTeam = tool.plans.filter(
      (p) =>
        p.tier === "team" &&
        p.pricePerSeat < currentPlan.pricePerSeat
    );
    for (const alt of cheaperTeam) {
      const altCost = calculatePlanCost(alt, entry.seats);
      if (altCost < currentCost) {
        const sav = currentCost - altCost;
        if (sav > bestRec.savings) {
          bestRec = {
            ...bestRec,
            recommendedAction: `Switch to ${alt.planName}`,
            recommendedPlan: alt.planId,
            newSpend: altCost,
            savings: sav,
            reasoning: `${alt.planName} at $${alt.pricePerSeat}/seat covers your team's needs at ${entry.seats} seats, saving $${sav.toFixed(0)}/mo over ${currentPlan.planName}.`,
            status: "can_optimize",
          };
        }
      }
    }
  }

  // ---- RULE 5: Check cross-tool alternatives for coding tools ----
  if (tool.category === "coding-ide" || tool.category === "coding-assistant") {
    const codingAlternatives = ALL_TOOLS.filter(
      (t) =>
        (t.category === "coding-ide" || t.category === "coding-assistant") &&
        t.toolId !== tool.toolId
    );

    for (const altTool of codingAlternatives) {
      // Find comparable plan in alternative tool
      const altPlan = findComparablePlan(
        altTool,
        currentPlan,
        entry.seats
      );
      if (altPlan) {
        const altCost = calculatePlanCost(altPlan, entry.seats);
        if (altCost < currentCost * 0.75) {
          // Only suggest if >25% cheaper
          const sav = currentCost - altCost;
          if (sav > bestRec.savings) {
            bestRec = {
              ...bestRec,
              recommendedAction: `Consider switching to ${altTool.toolName} ${altPlan.planName}`,
              recommendedPlan: altPlan.planId,
              newSpend: altCost,
              savings: sav,
              reasoning: `${altTool.toolName} ${altPlan.planName} at $${altPlan.pricePerSeat}/${altPlan.isPerSeat ? "seat" : "mo"} provides similar ${useCase} capabilities for ${Math.round((1 - altCost / currentCost) * 100)}% less than ${tool.toolName} ${currentPlan.planName}.`,
              status: "can_optimize",
              alternativeToolId: altTool.toolId,
              alternativeToolName: altTool.toolName,
            };
          }
        }
      }
    }
  }

  // ---- RULE 6: Credex credit opportunity ----
  if (currentCost > 200 && bestRec.savings === 0) {
    // If no other optimization found but spend is high, flag Credex opportunity
    const credexSavings = Math.round(currentCost * 0.15); // conservative 15%
    bestRec = {
      ...bestRec,
      recommendedAction: "Explore Credex discounted credits",
      newSpend: currentCost - credexSavings,
      savings: credexSavings,
      reasoning: `You're on the right plan, but at $${currentCost.toFixed(0)}/mo, you could save ~15% through Credex's discounted AI infrastructure credits sourced from companies with surplus capacity.`,
      status: "can_optimize",
    };
  }

  return bestRec;
}

// ============================================================================
// CONSOLIDATION CHECK
// ============================================================================
function checkConsolidation(
  tools: ToolEntry[],
  teamSize: number,
  useCase: UseCase
): AuditRecommendation[] {
  const recs: AuditRecommendation[] = [];

  // Check for duplicate AI chat tools
  const chatTools = tools.filter((t) => {
    const tool = getToolById(t.toolId);
    return tool?.category === "ai-chat";
  });

  if (chatTools.length >= 2) {
    // Find the cheapest one and recommend consolidating
    const sorted = chatTools
      .map((t) => ({
        entry: t,
        tool: getToolById(t.toolId)!,
        plan: getPlanById(t.toolId, t.planId)!,
      }))
      .filter((x) => x.tool && x.plan)
      .sort((a, b) => a.entry.monthlySpend - b.entry.monthlySpend);

    if (sorted.length >= 2) {
      // Recommend dropping the more expensive ones
      for (let i = 1; i < sorted.length; i++) {
        const drop = sorted[i];
        const keep = sorted[0];
        recs.push({
          toolId: drop.entry.toolId,
          toolName: drop.tool.toolName,
          currentPlan: drop.plan.planName,
          currentSpend: drop.entry.monthlySpend,
          seats: drop.entry.seats,
          recommendedAction: `Consolidate — use ${keep.tool.toolName} instead`,
          recommendedPlan: null,
          newSpend: 0,
          savings: drop.entry.monthlySpend,
          reasoning: `You're paying for both ${keep.tool.toolName} and ${drop.tool.toolName} for ${useCase}. For most teams, one AI chat tool is sufficient. Consolidating to ${keep.tool.toolName} ${keep.plan.planName} eliminates $${drop.entry.monthlySpend.toFixed(0)}/mo in redundant spend.`,
          status: "overspending",
        });
      }
    }
  }

  // Check for duplicate coding tools
  const codingTools = tools.filter((t) => {
    const tool = getToolById(t.toolId);
    return tool?.category === "coding-ide" || tool?.category === "coding-assistant";
  });

  if (codingTools.length >= 2) {
    const sorted = codingTools
      .map((t) => ({
        entry: t,
        tool: getToolById(t.toolId)!,
        plan: getPlanById(t.toolId, t.planId)!,
      }))
      .filter((x) => x.tool && x.plan)
      .sort((a, b) => a.entry.monthlySpend - b.entry.monthlySpend);

    if (sorted.length >= 2) {
      // Recommend keeping the best value one
      const best = sorted.reduce((prev, curr) =>
        curr.entry.monthlySpend > prev.entry.monthlySpend ? curr : prev
      );

      for (const item of sorted) {
        if (item.entry.toolId !== best.entry.toolId) {
          const sav = item.entry.monthlySpend;
          if (sav > 0) {
            recs.push({
              toolId: item.entry.toolId,
              toolName: item.tool.toolName,
              currentPlan: item.plan.planName,
              currentSpend: item.entry.monthlySpend,
              seats: item.entry.seats,
              recommendedAction: `Consolidate — ${best.tool.toolName} covers this`,
              recommendedPlan: null,
              newSpend: 0,
              savings: sav,
              reasoning: `Your team already pays for ${best.tool.toolName} which provides similar coding AI features. Running both ${item.tool.toolName} and ${best.tool.toolName} creates redundant spend of $${sav.toFixed(0)}/mo.`,
              status: "overspending",
            });
          }
        }
      }
    }
  }

  return recs;
}

// ============================================================================
// HELPERS
// ============================================================================
function getSavingsTier(
  monthlySavings: number
): "high" | "medium" | "low" | "optimal" {
  if (monthlySavings > 500) return "high";
  if (monthlySavings >= 100) return "medium";
  if (monthlySavings > 0) return "low";
  return "optimal";
}

function findComparablePlan(
  altTool: ReturnType<typeof getToolById> & object,
  currentPlan: ToolPlan,
  seats: number
): ToolPlan | null {
  if (!altTool) return null;

  // Match by tier first
  const sameTier = altTool.plans.filter(
    (p) => p.tier === currentPlan.tier && p.pricePerSeat > 0
  );
  if (sameTier.length > 0) {
    // Return cheapest option in same tier
    return sameTier.sort((a, b) => a.pricePerSeat - b.pricePerSeat)[0];
  }

  // If no same-tier match, find closest paid plan
  const paidPlans = altTool.plans.filter((p) => p.pricePerSeat > 0);
  if (paidPlans.length > 0) {
    return paidPlans.sort((a, b) => a.pricePerSeat - b.pricePerSeat)[0];
  }

  return null;
}

function getDowngradeReasoning(
  toolName: string,
  currentPlan: ToolPlan,
  altPlan: ToolPlan,
  savings: number,
  seats: number
): string {
  // Cursor-specific reasoning
  if (toolName === "Cursor") {
    if (currentPlan.planName === "Ultra" && altPlan.planName === "Pro+") {
      return `Cursor Ultra's 20x model usage is designed for power users running hundreds of agent requests daily. Pro+ gives you 3x usage — more than enough for most developers — saving $${savings.toFixed(0)}/mo${seats > 1 ? ` across ${seats} seats` : ""}.`;
    }
    if (currentPlan.planName === "Ultra" && altPlan.planName === "Pro") {
      return `Unless you're hitting usage limits on Pro daily, Ultra's 20x multiplier is overkill. Start with Pro ($20/mo) and upgrade only if you consistently hit limits — saving $${savings.toFixed(0)}/mo.`;
    }
    if (currentPlan.planName === "Pro+" && altPlan.planName === "Pro") {
      return `Pro+'s 3x usage boost is only worth it if you regularly exhaust Pro's limits. Most developers don't. Try Pro first — you can always upgrade later, saving $${savings.toFixed(0)}/mo.`;
    }
  }

  // Claude-specific reasoning
  if (toolName === "Claude") {
    if (currentPlan.planName.includes("Max") && altPlan.planName === "Pro") {
      return `Claude Max plans are for heavy, continuous usage (research marathons, all-day coding sessions). Pro gives you 5x free-tier limits — sufficient for most workflows — saving $${savings.toFixed(0)}/mo.`;
    }
  }

  // ChatGPT-specific reasoning
  if (toolName === "ChatGPT") {
    if (currentPlan.planName === "Pro" && altPlan.planName === "Plus") {
      return `ChatGPT Pro ($200/mo) is designed for researchers needing o3 pro mode and extended deep research. Plus ($20/mo) gives you full GPT-4o access and agent mode — sufficient for most use cases — saving $${savings.toFixed(0)}/mo.`;
    }
  }

  // Gemini-specific reasoning
  if (toolName === "Gemini") {
    if (currentPlan.planName === "AI Ultra") {
      return `Gemini Ultra at $250/mo is the most expensive consumer AI plan on the market. Unless you need Veo video generation and maximum research depth, ${altPlan.planName} at $${altPlan.pricePerSeat}/mo covers standard AI assistant needs — saving $${savings.toFixed(0)}/mo.`;
    }
  }

  // Generic reasoning
  return `${toolName} ${altPlan.planName} at $${altPlan.pricePerSeat}/${altPlan.isPerSeat ? "seat" : "mo"} provides core features for your ${seats > 1 ? "team's " : ""}needs. The additional capabilities of ${currentPlan.planName} aren't utilized enough to justify the $${savings.toFixed(0)}/mo premium.`;
}
