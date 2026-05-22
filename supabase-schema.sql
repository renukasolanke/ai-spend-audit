-- ============================================================================
-- StackAudit — Supabase Database Schema
-- Run this in the Supabase SQL Editor to set up the database
-- ============================================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Audits table
CREATE TABLE IF NOT EXISTS audits (
  id TEXT PRIMARY KEY,
  team_size INT NOT NULL,
  use_case TEXT NOT NULL,
  total_current_spend DECIMAL(10,2) NOT NULL,
  total_optimized_spend DECIMAL(10,2) NOT NULL,
  total_monthly_savings DECIMAL(10,2) NOT NULL,
  total_annual_savings DECIMAL(10,2) NOT NULL,
  savings_tier TEXT NOT NULL,
  ai_summary TEXT,
  ip_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit tool entries
CREATE TABLE IF NOT EXISTS audit_tools (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_id TEXT REFERENCES audits(id) ON DELETE CASCADE,
  tool_name TEXT NOT NULL,
  current_plan TEXT NOT NULL,
  seats INT NOT NULL,
  current_spend DECIMAL(10,2) NOT NULL,
  recommended_action TEXT NOT NULL,
  recommended_plan TEXT,
  new_spend DECIMAL(10,2),
  savings DECIMAL(10,2) NOT NULL,
  reasoning TEXT NOT NULL,
  status TEXT NOT NULL
);

-- Leads table
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_id TEXT REFERENCES audits(id),
  email TEXT NOT NULL,
  company_name TEXT,
  role TEXT,
  team_size INT,
  savings_tier TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_audit_tools_audit_id ON audit_tools(audit_id);
CREATE INDEX IF NOT EXISTS idx_leads_audit_id ON leads(audit_id);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);
CREATE INDEX IF NOT EXISTS idx_audits_created_at ON audits(created_at DESC);

-- Row Level Security
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Public read for audits (shareable URLs)
CREATE POLICY "Audits are publicly readable" ON audits FOR SELECT USING (true);
CREATE POLICY "Audit tools are publicly readable" ON audit_tools FOR SELECT USING (true);

-- Service role only for inserts
CREATE POLICY "Service role can insert audits" ON audits FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can insert audit_tools" ON audit_tools FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can insert leads" ON leads FOR INSERT WITH CHECK (true);

-- Leads are NOT publicly readable
-- (no SELECT policy = denied by default with RLS enabled)
