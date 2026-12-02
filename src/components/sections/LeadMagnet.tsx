/** The "Get the guide" box on the home page (lead magnet LM-2 on the live site). */
export function LeadMagnet() {
  return (
    <div
      data-label="front-page/lead-magnet"
      className="max-w-container tablet:px-6 desktop:px-8 container mx-auto px-4"
    >
      <div className="lm-download bg-card border-highlight rounded-lg border p-6">
        <h2 className="text-2xl font-bold text-white">Get the guide</h2>
        <p className="mt-4 text-base text-white">
          After Treatment: a free family planning guide for the first 90 days, covering what to plan
          before discharge and what to expect in the months that follow.
        </p>
        <div className="mt-4 flex flex-wrap gap-4">
          <a
            href="/after-treatment-family-guide/"
            data-lead-magnet="LM-2"
            data-lm-method="page_link"
            className="bg-highlight inline-block rounded-lg px-6 py-3 font-semibold"
            style={{ color: '#0d112b', textDecoration: 'none' }}
          >
            Read the guide
          </a>
        </div>
        <p className="text-muted mt-4 text-sm">
          This guide is a planning tool for families. It isn&apos;t medical advice.
        </p>
      </div>
    </div>
  );
}
