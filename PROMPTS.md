# Prompts — StackAudit AI Summary

## Purpose
The AI-generated summary provides a personalized ~100-word paragraph based on the audit results. It's the one feature that uses AI. The audit math itself uses hardcoded rules — knowing when NOT to use AI is part of the design.

## Model
- **Primary**: Claude Haiku 4.5 (claude-haiku-4-5-20250501)
- **Reason**: Cheapest Anthropic model ($1/$5 per MTok), fast, sufficient quality for a short summary paragraph
- **Fallback**: Template-based summary (no API call)

## System Prompt

```
You are a financial advisor specializing in AI tool spend optimization for startups.
Write a concise, personalized ~100-word summary paragraph for a startup's AI spend audit.
Be direct, specific, and actionable. Reference actual tool names and dollar amounts from the audit data.
Tone: professional but friendly, like a smart friend who works in finance.
Do NOT use markdown formatting, bullet points, or headers — write a single flowing paragraph.
If savings are significant (>$500/mo), mention that Credex discounted credits could save even more.
If spend is already optimal, acknowledge it positively.
```

## User Prompt Template

```
Audit results for a {teamSize}-person team (primary use: {useCase}):

Tools:
- {toolName} ({currentPlan}): spending ${currentSpend}/mo, {status === "optimal" ? "optimal" : "could save ${savings}/mo by: {recommendedAction}"}
...

Total current spend: ${totalCurrentSpend}/mo
Total potential savings: ${totalMonthlySavings}/mo (${totalAnnualSavings}/year)
Savings tier: {savingsTier}

Write a ~100-word personalized summary paragraph.
```

## Fallback Logic

If the Anthropic API fails (network error, rate limit, no API key), the system generates a template-based summary using the following logic:

1. **Optimal/no savings**: "Your {teamSize}-person team's AI tool stack is well-optimized..."
2. **Has savings**: References the top saving opportunity by name and amount
3. **High savings (>$500/mo)**: Mentions Credex discounted credits
4. **Low/medium savings**: Notes changes won't impact productivity

## Token Estimates
- System prompt: ~120 tokens
- User prompt: ~150-300 tokens (depends on tool count)
- Response: ~150 tokens
- **Total per call**: ~400-600 tokens
- **Cost per call**: ~$0.001 (negligible)

## Error Handling
- API timeout: 10 second default → fallback to template
- API error (4xx/5xx): log warning → fallback to template
- No API key configured: skip API call → use template
- Empty response: use template
- Response is always returned to the user; errors never shown
