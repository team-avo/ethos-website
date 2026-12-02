/**
 * Receives the optional "email me my results" form on the sober living checklist and
 * forwards it to a GoHighLevel inbound webhook (env GHL_SCORECARD_WEBHOOK_URL).
 * The only server code on the site.
 */
const FIELDS = {
  first_name: 100,
  email: 200,
  role: 40,
  lead_magnet: 20,
  home_name: 200,
  score: 10,
  result: 100,
  red_flags: 600,
} as const;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  if (typeof body !== 'object' || body === null) {
    return Response.json({ ok: false }, { status: 400 });
  }

  // Honeypot: people never see this field. Pretend it worked so bots don't adapt.
  if (body.website) return Response.json({ ok: true });

  const lead: Record<string, string> = {};
  for (const [name, max] of Object.entries(FIELDS)) {
    lead[name] = String(body[name] ?? '')
      .trim()
      .slice(0, max);
  }
  if (!(lead.first_name || lead.email || lead.role)) {
    return Response.json({ ok: false }, { status: 400 });
  }

  const webhook = process.env.GHL_SCORECARD_WEBHOOK_URL;
  if (!webhook) {
    console.error('Scorecard lead not sent: GHL_SCORECARD_WEBHOOK_URL is not set');
    return Response.json({ ok: false }, { status: 503 });
  }
  try {
    const res = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...lead, source: 'Sober living questions checklist' }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`webhook answered ${res.status}`);
    return Response.json({ ok: true });
  } catch (error) {
    console.error('Scorecard lead not sent:', error instanceof Error ? error.message : error);
    return Response.json({ ok: false }, { status: 502 });
  }
}
