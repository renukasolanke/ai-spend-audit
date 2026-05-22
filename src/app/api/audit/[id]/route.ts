import { NextRequest, NextResponse } from "next/server";
import { auditCache } from "../../audit/route";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;

  // Try in-memory cache first
  const cached = auditCache.get(id);
  if (cached) {
    return NextResponse.json(cached);
  }

  // Try Supabase if configured
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    try {
      const { getServerSupabase } = await import("@/lib/supabase");
      const supabase = getServerSupabase();

      const { data: audit, error: auditError } = await supabase
        .from("audits")
        .select("*")
        .eq("id", id)
        .single();

      if (auditError || !audit) {
        return NextResponse.json(
          { error: "Audit not found" },
          { status: 404 }
        );
      }

      const { data: tools, error: toolsError } = await supabase
        .from("audit_tools")
        .select("*")
        .eq("audit_id", id);

      if (toolsError) {
        return NextResponse.json(
          { error: "Failed to load audit details" },
          { status: 500 }
        );
      }

      const result = {
        id: audit.id,
        recommendations: (tools || []).map((t: Record<string, unknown>) => ({
          toolId: "",
          toolName: t.tool_name,
          currentPlan: t.current_plan,
          currentSpend: t.current_spend,
          seats: t.seats,
          recommendedAction: t.recommended_action,
          recommendedPlan: t.recommended_plan,
          newSpend: t.new_spend,
          savings: t.savings,
          reasoning: t.reasoning,
          status: t.status,
        })),
        totalCurrentSpend: audit.total_current_spend,
        totalOptimizedSpend: audit.total_optimized_spend,
        totalMonthlySavings: audit.total_monthly_savings,
        totalAnnualSavings: audit.total_annual_savings,
        savingsTier: audit.savings_tier,
        teamSize: audit.team_size,
        useCase: audit.use_case,
        aiSummary: audit.ai_summary,
        createdAt: audit.created_at,
      };

      return NextResponse.json(result);
    } catch (err) {
      console.error("DB fetch error:", err);
    }
  }

  return NextResponse.json({ error: "Audit not found" }, { status: 404 });
}
