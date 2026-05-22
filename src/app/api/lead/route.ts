import { NextRequest, NextResponse } from "next/server";

// Rate limit map for lead submissions
const leadRateLimit = new Map<string, { count: number; resetAt: number }>();

function checkLeadRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = leadRateLimit.get(ip);

  if (!entry || now > entry.resetAt) {
    leadRateLimit.set(ip, { count: 1, resetAt: now + 3600000 });
    return true;
  }

  if (entry.count >= 5) return false;
  entry.count++;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";

    if (!checkLeadRateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again later." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { email, companyName, role, teamSize, auditId, savingsTier, honeypot } = body;

    // Honeypot check — if the hidden field has a value, it's a bot
    if (honeypot) {
      // Silently accept to not reveal the honeypot to the bot
      return NextResponse.json({ success: true });
    }

    // Validate email
    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid email is required" },
        { status: 400 }
      );
    }

    // Sanitize
    const sanitizedEmail = email.trim().toLowerCase().substring(0, 255);
    const sanitizedCompany = companyName
      ? String(companyName).trim().substring(0, 255)
      : null;
    const sanitizedRole = role
      ? String(role).trim().substring(0, 255)
      : null;

    // Save to Supabase if configured
    let savedToDb = false;
    if (
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
    ) {
      try {
        const { getServerSupabase } = await import("@/lib/supabase");
        const supabase = getServerSupabase();

        const { error: insertError } = await supabase.from("leads").insert({
          audit_id: auditId || null,
          email: sanitizedEmail,
          company_name: sanitizedCompany,
          role: sanitizedRole,
          team_size: teamSize || null,
          savings_tier: savingsTier || null,
        });

        if (insertError) {
          console.error("Failed to save lead:", insertError);
        } else {
          savedToDb = true;
        }
      } catch (dbErr) {
        console.error("Database error:", dbErr);
      }
    }

    // Send confirmation email via Resend if configured
    let emailSent = false;
    if (process.env.RESEND_API_KEY) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: "StackAudit <noreply@stackaudit.dev>",
            to: [sanitizedEmail],
            subject:
              savingsTier === "high" || savingsTier === "medium"
                ? `Your AI Spend Audit: $${body.monthlySavings || "significant"} in monthly savings found`
                : "Your AI Spend Audit Results",
            html: generateEmailHtml(body, savingsTier),
          }),
        });

        emailSent = res.ok;
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          console.warn("Resend error:", errData);
        }
      } catch (emailErr) {
        console.warn("Email send failed:", emailErr);
      }
    }

    return NextResponse.json({
      success: true,
      savedToDb,
      emailSent,
    });
  } catch (err) {
    console.error("Lead API error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

function generateEmailHtml(
  data: { monthlySavings?: number; annualSavings?: number; auditId?: string },
  savingsTier?: string
): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://stackaudit.dev";

  return `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #06080f; color: #f1f5f9; padding: 40px 32px;">
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="font-size: 24px; font-weight: 700; margin: 0;">
          Stack<span style="color: #3b82f6;">Audit</span>
        </h1>
        <p style="color: #94a3b8; font-size: 14px; margin-top: 4px;">by Credex</p>
      </div>
      
      <h2 style="font-size: 20px; margin-bottom: 16px;">Your AI Spend Audit Results</h2>
      
      ${
        data.monthlySavings && data.monthlySavings > 0
          ? `
        <div style="background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(59, 130, 246, 0.1)); border: 1px solid rgba(16, 185, 129, 0.2); border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
          <p style="color: #94a3b8; font-size: 14px; margin: 0 0 8px;">Potential monthly savings</p>
          <p style="font-size: 36px; font-weight: 700; color: #34d399; margin: 0;">$${data.monthlySavings.toFixed(0)}/mo</p>
          <p style="color: #94a3b8; font-size: 14px; margin-top: 4px;">$${(data.annualSavings || data.monthlySavings * 12).toFixed(0)}/year</p>
        </div>
      `
          : `
        <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2); border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
          <p style="font-size: 18px; color: #34d399; margin: 0;">✅ Your AI spend is well-optimized!</p>
        </div>
      `
      }
      
      <p style="color: #94a3b8; font-size: 14px; line-height: 1.7; margin-bottom: 24px;">
        ${
          data.auditId
            ? `<a href="${appUrl}/audit/${data.auditId}" style="color: #3b82f6; text-decoration: none;">View your full audit report →</a>`
            : ""
        }
      </p>
      
      ${
        savingsTier === "high"
          ? `
        <div style="background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.2); border-radius: 12px; padding: 24px; margin-bottom: 24px;">
          <h3 style="font-size: 16px; margin: 0 0 8px;">💰 Unlock even more savings with Credex</h3>
          <p style="color: #94a3b8; font-size: 14px; margin: 0; line-height: 1.6;">
            With savings this significant, Credex's discounted AI infrastructure credits could save you an additional 15-30%. A Credex advisor will reach out within 48 hours to discuss your options.
          </p>
        </div>
      `
          : ""
      }
      
      <div style="border-top: 1px solid rgba(148, 163, 184, 0.1); padding-top: 24px; margin-top: 32px;">
        <p style="color: #64748b; font-size: 12px; text-align: center;">
          StackAudit by Credex — Free AI spend audits for startups<br>
          Pricing data sourced from official vendor pages, updated May 2026.
        </p>
      </div>
    </div>
  `;
}
