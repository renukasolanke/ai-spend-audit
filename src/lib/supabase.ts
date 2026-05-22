import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

// Client-side Supabase client (uses anon key)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side Supabase client (uses service role key for bypassing RLS)
export function getServerSupabase() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!serviceRoleKey) {
    console.warn("SUPABASE_SERVICE_ROLE_KEY not set — falling back to anon key");
    return supabase;
  }
  return createClient(supabaseUrl, serviceRoleKey);
}

// Type for audit stored in Supabase
export interface DBAudit {
  id: string;
  team_size: number;
  use_case: string;
  total_current_spend: number;
  total_optimized_spend: number;
  total_monthly_savings: number;
  total_annual_savings: number;
  savings_tier: string;
  ai_summary: string | null;
  created_at: string;
}

export interface DBAuditTool {
  id: string;
  audit_id: string;
  tool_name: string;
  current_plan: string;
  seats: number;
  current_spend: number;
  recommended_action: string;
  recommended_plan: string | null;
  new_spend: number | null;
  savings: number;
  reasoning: string;
  status: string;
}

export interface DBLead {
  id: string;
  audit_id: string;
  email: string;
  company_name: string | null;
  role: string | null;
  team_size: number | null;
  savings_tier: string | null;
  created_at: string;
}
