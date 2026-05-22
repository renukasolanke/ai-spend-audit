import { NextRequest, NextResponse } from "next/server";
import { runAudit, type ToolEntry } from "@/lib/audit-rules";
import type { UseCase } from "@/lib/pricing-data";
import { generateAuditId } from "@/lib/utils";

// Simple in-memory rate limiting (per IP, max 10 audits/hour)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 3600000 }); // 1 hour
    return true;
  }

  if (entry.count >= 10) {
    return false;
  }

  entry.count++;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    // Rate limit check
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please try again later." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { teamSize, useCase, tools } = body as {
      teamSize: number;
      useCase: UseCase;
      tools: ToolEntry[];
    };

    // Validate
    if (!teamSize || teamSize < 1) {
      return NextResponse.json(
        { error: "Team size must be at least 1" },
        { status: 400 }
      );
    }

    if (!tools || !Array.isArray(tools) || tools.length === 0) {
      return NextResponse.json(
        { error: "At least one tool is required" },
        { status: 400 }
      );
    }

    if (tools.length > 20) {
      return NextResponse.json(
        { error: "Too many tools (max 20)" },
        { status: 400 }
      );
    }

    // Run the audit engine
    const result = runAudit(tools, teamSize, useCase);

    // Generate a unique ID for this audit
    const auditId = generateAuditId();

    // Try to save to Supabase if configured
    let savedToDb = false;
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const { getServerSupabase } = await import("@/lib/supabase");
        const supabase = getServerSupabase();

        // Save audit
        const { error: auditError } = await supabase.from("audits").insert({
          id: auditId,
          team_size: teamSize,
          use_case: useCase,
          total_current_spend: result.totalCurrentSpend,
          total_optimized_spend: result.totalOptimizedSpend,
          total_monthly_savings: result.totalMonthlySavings,
          total_annual_savings: result.totalAnnualSavings,
          savings_tier: result.savingsTier,
          ip_hash: ip ? btoa(ip).substring(0, 20) : null,
        });

        if (auditError) {
          console.error("Failed to save audit:", auditError);
        } else {
          // Save tool recommendations
          const toolRows = result.recommendations.map((r) => ({
            audit_id: auditId,
            tool_name: r.toolName,
            current_plan: r.currentPlan,
            seats: r.seats,
            current_spend: r.currentSpend,
            recommended_action: r.recommendedAction,
            recommended_plan: r.recommendedPlan,
            new_spend: r.newSpend,
            savings: r.savings,
            reasoning: r.reasoning,
            status: r.status,
          }));

          const { error: toolsError } = await supabase
            .from("audit_tools")
            .insert(toolRows);

          if (toolsError) {
            console.error("Failed to save audit tools:", toolsError);
          } else {
            savedToDb = true;
          }
        }
      } catch (dbErr) {
        console.error("Database save failed:", dbErr);
      }
    }

    // Return the audit result with the ID
    // Store in a temporary in-memory cache for retrieval
    auditCache.set(auditId, {
      ...result,
      id: auditId,
      createdAt: new Date().toISOString(),
    });

    // Clean old cache entries (keep last 1000)
    if (auditCache.size > 1000) {
      const keys = Array.from(auditCache.keys());
      for (let i = 0; i < keys.length - 1000; i++) {
        auditCache.delete(keys[i]);
      }
    }

    return NextResponse.json({
      id: auditId,
      ...result,
      savedToDb,
    });
  } catch (err) {
    console.error("Audit API error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// In-memory audit cache (works without database)
export const auditCache = new Map<
  string,
  {
    id: string;
    recommendations: ReturnType<typeof runAudit>["recommendations"];
    totalCurrentSpend: number;
    totalOptimizedSpend: number;
    totalMonthlySavings: number;
    totalAnnualSavings: number;
    savingsTier: string;
    teamSize: number;
    useCase: string;
    createdAt: string;
  }
>();
