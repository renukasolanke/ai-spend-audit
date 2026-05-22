# Architecture — StackAudit

## Framework Choice: Next.js 15 (App Router) + TypeScript

**Why Next.js?**
- **SSR for OG tags**: Shareable audit URLs need server-rendered Open Graph meta tags for proper link previews on Twitter/LinkedIn. Next.js App Router makes this trivial with `generateMetadata()`.
- **API routes**: The audit engine, lead capture, AI summary, and OG image generation all need server-side endpoints. Next.js API routes avoid a separate backend.
- **Performance**: App Router supports React Server Components, streaming, and ISR for fast page loads.
- **Deployment**: Vercel gives us zero-config deployment with edge functions and automatic HTTPS.

**Why TypeScript?**
- Pricing data has complex nested types (tools → plans → features). TypeScript catches mismatches at build time.
- API contracts between frontend and backend are type-safe.
- The audit engine's rule system benefits from exhaustive type checking.

**Why not plain JavaScript?**
- The pricing data alone is ~400 lines of structured data. Without types, a typo in a plan ID would only show up at runtime.
- The audit rules reference specific plan properties — TypeScript ensures these references stay valid.

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    NEXT.JS APP (VERCEL)                  │
│                                                         │
│  Pages (App Router)                                     │
│  ├── / .................... Landing page (client)       │
│  ├── /audit ............... Spend input form (client)   │
│  └── /audit/[id] ......... Results page (client+meta)   │
│                                                         │
│  API Routes                                             │
│  ├── POST /api/audit ...... Run audit engine            │
│  ├── GET  /api/audit/[id] . Retrieve audit              │
│  ├── POST /api/lead ....... Lead capture                │
│  ├── POST /api/summary .... AI-generated summary        │
│  └── GET  /api/og/[id] .... Dynamic OG image            │
│                                                         │
│  Core Engine (src/lib/)                                 │
│  ├── pricing-data.ts ...... All tool/plan pricing       │
│  ├── audit-rules.ts ....... Plan-fit + alternative logic│
│  └── utils.ts ............. Formatters, helpers          │
└─────────────────────────────────────────────────────────┘
         │                              │
         ▼                              ▼
  ┌──────────────┐            ┌──────────────────┐
  │   SUPABASE   │            │   ANTHROPIC API  │
  │  (optional)  │            │  Claude Haiku    │
  │  Postgres DB │            │  (AI summaries)  │
  └──────────────┘            └──────────────────┘
         │                              
         ▼                    ┌──────────────────┐
  Stores:                     │     RESEND       │
  - audits                    │  (optional)      │
  - audit_tools               │  Transactional   │
  - leads                     │  emails          │
                              └──────────────────┘
```

## Data Flow

1. **User fills form** → state persisted in `localStorage`
2. **Submit** → `POST /api/audit` runs the audit engine (pure rule-based logic)
3. **Engine returns** → audit ID + results; data optionally saved to Supabase
4. **Results page loads** → fetches audit data, requests AI summary in parallel
5. **AI summary** → Anthropic Claude Haiku generates personalized paragraph; template fallback on failure
6. **Lead capture** → `POST /api/lead` saves to Supabase, triggers Resend email
7. **Share** → unique URL with dynamic OG image at `/api/og/[id]`

## Abuse Protection

**Honeypot field**: A hidden form field (`website`) that real users never see. Bots that auto-fill all fields will populate it, and the server silently rejects the submission.

**Rate limiting**: In-memory IP-based rate limiting:
- Audits: 10 per IP per hour
- Lead submissions: 5 per IP per hour

**Why not hCaptcha?** For a free tool targeting busy startup founders, any friction before value delivery hurts conversion. Honeypot + rate limiting handles 95% of abuse with zero user friction.

## Styling

- **Tailwind CSS** for utility classes + **custom CSS variables** for the design system
- Dark-first design with glassmorphism card effects
- Color palette: deep navy (#06080f) → electric blue (#3b82f6) → emerald (#10b981)
- Typography: Inter (body) + JetBrains Mono (numbers/code)
- Animations: CSS keyframes for fade-in, count-up, staggered children

## Database (Optional)

The app works fully without Supabase — audit data is cached in-memory. Supabase adds persistence for:
- Audit history retrieval
- Lead storage for CRM export
- Analytics on popular tools/savings patterns

Schema: 3 tables (`audits`, `audit_tools`, `leads`) with RLS policies.
