This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
StackAudit — AI Spend Intelligence for Startups
A free web app by Credex that audits AI tool spend, surfaces overspend, and recommends optimizations. The name "StackAudit" communicates instant value: audit your AI stack.

Product Naming Decision
StackAudit — clean, memorable, and descriptive. Alternatives considered:

"SpendScope" — too generic
"AI Spend Checker" — too long, not brandable
"Trimline" — cool but unclear
Tech Stack Decisions
Layer	Choice	Justification
Framework	Next.js 15 (App Router)	SSR for OG tags on shared URLs, API routes for backend, ISR for audit pages, React ecosystem
Language	TypeScript	Type safety for pricing data, audit engine, API contracts
Styling	Tailwind CSS + shadcn/ui	Rapid premium UI development, accessible components, consistent design system
Database	Supabase (Postgres + Auth)	Free tier (500MB), real-time, RLS, easy setup, hosted Postgres
Email	Resend (free tier)	100 emails/day free, simple API, great DX
AI Summary	Anthropic Claude API (Haiku 4.5)	Cheapest option for ~100-word summaries, graceful fallback to template
Deployment	Vercel	Native Next.js support, edge functions, automatic OG image generation
Abuse Protection	Honeypot field + rate limiting (Next.js middleware)	No user friction (vs hCaptcha), effective against bots
Architecture Overview
┌─────────────────────────────────────────────────────────┐
│                    NEXT.JS APP (VERCEL)                  │
│                                                         │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │  Landing     │  │  Spend Form  │  │ Results Page  │  │
│  │  Page (/)    │→ │  (/audit)    │→ │ (/audit/[id]) │  │
│  └─────────────┘  └──────────────┘  └───────────────┘  │
│                                                         │
│  ┌──────────────────────────────────────────────────┐   │
│  │                 API ROUTES                        │   │
│  │  /api/audit      — run audit, save, return ID    │   │
│  │  /api/lead       — capture email + lead info     │   │
│  │  /api/summary    — AI-generated summary          │   │
│  │  /api/og/[id]    — dynamic OG image generation   │   │
│  └──────────────────────────────────────────────────┘   │
│                                                         │
│  ┌──────────────────────────────────────────────────┐   │
│  │               AUDIT ENGINE (lib/)                 │   │
│  │  pricing-data.ts  — all tool/plan pricing         │   │
│  │  audit-rules.ts   — plan-fit + alternative logic  │   │
│  │  calculator.ts    — savings computation           │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
          │                              │
          ▼                              ▼
   ┌──────────────┐            ┌──────────────────┐
   │   SUPABASE   │            │   ANTHROPIC API  │
   │  (Postgres)  │            │   (Claude Haiku) │
   │              │            │                  │
   │  audits      │            │  /v1/messages    │
   │  leads       │            └──────────────────┘
   │  audit_tools │                     │
   └──────────────┘            ┌──────────────────┐
                               │     RESEND       │
                               │  (Email sender)  │
                               └──────────────────┘
Proposed Changes
Component 1: Project Setup & Configuration
[NEW] Package & Config Files
package.json — Next.js 15, TypeScript, Tailwind, shadcn/ui, Supabase client, Resend SDK, Anthropic SDK
tsconfig.json — strict TypeScript config
tailwind.config.ts — custom color palette, fonts (Inter + JetBrains Mono)
next.config.ts — image domains, env vars
.env.local.example — template for all required env vars:
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
RESEND_API_KEY=
NEXT_PUBLIC_APP_URL=
[NEW] ARCHITECTURE.md
Framework justification, data flow diagrams, deployment architecture.

[NEW] PRICING_DATA.md
Every pricing number traced to official URLs. Updated as of May 2026.

[NEW] PROMPTS.md
Full prompt used for AI-generated personalized summary.

Component 2: Design System & Layout
[NEW] src/app/layout.tsx
Root layout with Inter font, metadata, dark theme support.

[NEW] src/app/globals.css
Tailwind base + custom CSS variables for the design system:

Dark-first design with gradient accents
Glassmorphism card effects
Smooth animations and transitions
Color palette: deep navy (#0A0F1C) → electric blue (#3B82F6) → emerald (#10B981)
[NEW] src/components/ui/ (shadcn components)
Button, Card, Input, Select, Badge, Dialog, Toast — all from shadcn/ui.

[NEW] src/components/layout/
Header.tsx — minimal nav with StackAudit logo
Footer.tsx — Credex branding, links
Component 3: Pricing Data & Audit Engine
[NEW] src/lib/pricing-data.ts
Complete pricing database for all supported tools:

Tool	Plans	Price/mo (per seat)
Cursor	Hobby (Free), Pro ($20), Pro+ ($60), Ultra ($200), Teams ($40), Enterprise (custom ~$50)	
GitHub Copilot	Pro ($10), Pro+ ($39), Business ($19), Enterprise ($39)	
Claude	Free ($0), Pro ($20), Max 5x ($100), Max 20x ($200), Team Std ($25), Team Premium ($125), Enterprise (custom)	
ChatGPT	Free ($0), Plus ($20), Pro ($200), Business ($25 monthly / $20 annual), Enterprise (custom ~$55)	
Anthropic API	Pay-per-token: Haiku ($1/$5), Sonnet ($3/$15), Opus ($5/$25) per MTok	
OpenAI API	Pay-per-token: GPT-4o ($2.50/$10), GPT-4o mini ($0.15/$0.60), o3 ($2/$8) per MTok	
Gemini	AI Plus ($8), AI Pro ($20), AI Ultra ($250), API pay-per-token	
Windsurf	Free ($0), Pro ($15), Teams ($30), Enterprise (~$60)	
Each entry includes: toolId, toolName, plans[] with planId, planName, pricePerSeat, minSeats, features[], category (coding/general/api), bestFor[].

[NEW] src/lib/audit-rules.ts
The audit engine evaluates each tool entry with these rules:

Plan Right-Sizing

Team/Business plan with <3 users → recommend individual plans (save the per-seat premium)
Enterprise plan with <20 users → recommend Teams/Business tier
Pro/paid plan for < 5 hrs/week usage → recommend Free/Hobby tier
Same-Vendor Downgrade

Cursor Ultra for normal usage → recommend Pro+ (save $140/user/mo)
Claude Max 20x when Team Standard covers needs → save $175/seat/mo
ChatGPT Pro when Plus suffices → save $180/mo
GitHub Copilot Enterprise without using Enterprise features → recommend Business (save $20/seat/mo)
Cross-Tool Alternatives (use-case aware)

For coding: Cursor Pro ($20) vs GitHub Copilot Pro ($10) vs Windsurf Pro ($15) — if using both, consolidate
For general AI: ChatGPT Plus ($20) vs Claude Pro ($20) vs Gemini Pro ($20) — if paying for multiple similar tools, recommend consolidating
For API usage: Compare token costs across providers for same capability tier
Credex Credit Savings

For any tool spend >$200/mo: flag as eligible for Credex discounted credits (typically 15-30% savings)
Show as additional savings layer on top of plan optimization
Team Efficiency

Multiple overlapping coding assistants on same team → consolidate
Paying for both ChatGPT Team + Claude Team → pick one based on use case
Unused seats (spending for X seats but team size is Y < X) → reduce seats
[NEW] src/lib/calculator.ts
Pure functions that compute:

calculateCurrentSpend(tools[]) → total monthly
calculateOptimizedSpend(tools[], recommendations[]) → optimized monthly
calculateSavings(current, optimized) → monthly + annual savings
getSavingsTier(monthlySavings) → 'high' (>$500) | 'medium' ($100-500) | 'low' (<$100) | 'optimal'
Component 4: Spend Input Form
[NEW] src/app/audit/page.tsx
Multi-section form with these fields:

Team Info Section:

Team size (number input)
Primary use case (select: coding / writing / data / research / mixed)
AI Tools Section (dynamic, add/remove tools): For each tool:

Tool name (select from supported list)
Plan (dynamic select based on tool)
Number of seats (number input)
Current monthly spend (currency input — auto-filled based on plan × seats, but editable for custom pricing)
Form Features:

State persisted to localStorage on every change
Restored from localStorage on page load
Animated transitions when adding/removing tools
Real-time spend total shown as user fills form
Validation: at least 1 tool, valid spend amounts
"Run My Audit" CTA button — large, gradient, prominent
[NEW] src/components/audit/
ToolEntryCard.tsx — single tool input with plan selector
TeamInfoForm.tsx — team size + use case
SpendSummaryBar.tsx — sticky bar showing running total
AddToolButton.tsx — dropdown to add new tool
Component 5: Audit Results Page
[NEW] src/app/audit/[id]/page.tsx
Server-rendered page (for OG tags) that displays:

Hero Section:

Total monthly savings (big animated number with count-up animation)
Total annual savings (12× monthly)
Savings tier badge: "Major Savings Found" / "Good Savings Available" / "You're Spending Well"
Per-Tool Breakdown Cards: Each card shows:

Tool name + current plan → recommended action
Current spend → new spend → savings
1-sentence reasoning (e.g., "Your team of 2 doesn't need Cursor Teams ($40/user). Individual Pro ($20/user) gives you the same features for coding, saving $40/mo.")
Status badge: 🔴 Overspending / 🟡 Can Optimize / 🟢 Optimal
AI-Generated Summary:

~100 word personalized paragraph
Styled as a quote/callout block
Loading state with skeleton while API call completes
Credex CTA Section:

If savings > $500/mo: prominent CTA — "Credex can save you even more with discounted AI credits. Book a free consultation."
If savings $100-$500/mo: medium CTA — "Want to save even more? Credex offers discounted credits."
If savings < $100/mo or optimal: subtle CTA — "You're spending efficiently. We'll notify you when new optimizations apply to your stack."
Lead Capture Section:

Email input (required)
Company name (optional)
Role (optional)
"Get My Full Report" / "Notify Me" button
Honeypot field (hidden, catches bots)
Shown AFTER the full audit is visible — value first
Share Section:

"Share your audit" with copy-link button
Social share buttons (Twitter, LinkedIn)
Preview of how the shared link will look
Component 6: API Routes
[NEW] src/app/api/audit/route.ts
POST: receives form data, runs audit engine, saves to Supabase, returns audit ID
Validates input, rate-limits (max 10 audits per IP per hour)
[NEW] src/app/api/lead/route.ts
POST: receives email + optional fields + audit ID
Saves to Supabase leads table
Triggers Resend transactional email
Rate limit: 5 submissions per IP per hour
Honeypot check: if hidden field has value, silently reject
[NEW] src/app/api/summary/route.ts
POST: receives audit data, calls Anthropic Claude Haiku
Returns AI-generated summary paragraph
Fallback: if API fails, returns template-based summary
Rate limit: same as audit
[NEW] src/app/api/og/[id]/route.ts
GET: generates dynamic OG image using @vercel/og (Satori)
Shows: "StackAudit found $X/mo in savings across Y tools"
Cached for 1 hour
Component 7: Database Schema (Supabase)
[NEW] Supabase tables
sql
-- Audits table
CREATE TABLE audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_size INT NOT NULL,
  use_case TEXT NOT NULL,
  total_current_spend DECIMAL(10,2) NOT NULL,
  total_optimized_spend DECIMAL(10,2) NOT NULL,
  total_monthly_savings DECIMAL(10,2) NOT NULL,
  total_annual_savings DECIMAL(10,2) NOT NULL,
  savings_tier TEXT NOT NULL, -- 'high', 'medium', 'low', 'optimal'
  ai_summary TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  ip_hash TEXT -- for rate limiting, hashed for privacy
);
-- Audit tool entries
CREATE TABLE audit_tools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_id UUID REFERENCES audits(id) ON DELETE CASCADE,
  tool_name TEXT NOT NULL,
  current_plan TEXT NOT NULL,
  seats INT NOT NULL,
  current_spend DECIMAL(10,2) NOT NULL,
  recommended_action TEXT NOT NULL,
  recommended_plan TEXT,
  new_spend DECIMAL(10,2),
  savings DECIMAL(10,2) NOT NULL,
  reasoning TEXT NOT NULL,
  status TEXT NOT NULL -- 'overspending', 'can_optimize', 'optimal'
);
-- Leads table
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_id UUID REFERENCES audits(id),
  email TEXT NOT NULL,
  company_name TEXT,
  role TEXT,
  team_size INT,
  savings_tier TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
RLS Policies:

audits: public read (for shareable URLs), insert via service role only
audit_tools: public read (joined with audit), insert via service role only
leads: no public access, insert/read via service role only
Component 8: Shareable URLs & OG Tags
[MODIFY] src/app/audit/[id]/page.tsx
Dynamic generateMetadata() function that reads audit from Supabase
Sets Open Graph tags:
title: "StackAudit: $X/mo savings found across Y AI tools"
description: "Free AI spend audit by Credex. See where you're overspending."
image: /api/og/{id}
Twitter card meta tags (twitter:card, twitter:image, etc.)
Public URL strips email/company from display — shows only tools + savings
[NEW] src/app/audit/[id]/public/page.tsx
Public-facing version of audit results
No email, company name visible
Same tool breakdown and savings numbers
CTA: "Run your own free audit"
Component 9: Email Integration
[NEW] src/lib/email.ts
Resend integration
Sends confirmation email with audit summary
For high-savings leads: includes "A Credex advisor will reach out within 48 hours"
Template: clean HTML email with branding
Component 10: Landing Page
[NEW] src/app/page.tsx
Premium landing page with:

Hero: "Your team is overspending on AI tools. Find out by how much." + "Run Free Audit" CTA
How it works: 3-step animation (Input tools → Get audit → Save money)
Tool logos: Shows all supported tools in a marquee/grid
Social proof / stats: "Average startup saves $340/mo" (computed dynamically from recent audits)
Trust signals: "No login required. Value shown before any email ask."
FAQ section: Accordion with common questions
Footer: Powered by Credex branding
Open Questions
IMPORTANT

Supabase credentials: Do you have an existing Supabase project, or should I create the schema SQL for you to run manually? I'll code everything to work with env vars.

IMPORTANT

Anthropic API key: Do you have an API key for Claude? The AI summary feature needs one. I'll build the fallback template regardless, so the app works without it.

IMPORTANT

Resend API key: Do you have a Resend account? Needed for transactional emails. The app will work without it (email capture still saves to DB, just won't send confirmation).

IMPORTANT

Deployment: Are you planning to deploy on Vercel? The OG image generation uses @vercel/og which is Vercel-specific. I can use an alternative approach if needed.

NOTE

Credex branding: I don't have Credex's brand colors/logo. I'll use a clean design system and placeholder logo that you can swap. If you have brand assets, share them.

Verification Plan
Automated Tests
Audit engine unit tests: Test all pricing rules with known inputs → expected outputs
API route tests: Test audit creation, lead capture, rate limiting
Build verification: npm run build passes with no errors
Lint check: ESLint + TypeScript strict mode passes
Browser Testing
Full user flow: landing → form → audit results → lead capture → share URL
Form persistence: fill form, reload, verify data restored
OG tags: verify with Twitter Card Validator / OG debugger
Mobile responsiveness: test at 375px, 768px, 1024px, 1440px
Lighthouse audit: target Performance ≥ 85, Accessibility ≥ 90, Best Practices ≥ 90
Manual Verification
Test audit accuracy with realistic scenarios:
Startup with 5 devs using Cursor Teams + GitHub Copilot Business + ChatGPT Team
Solo dev using Claude Max 20x + Cursor Ultra
Team using redundant tools (ChatGPT Team + Claude Team for same use case)
Verify email delivery via Resend dashboard
Verify shared URL strips PII
