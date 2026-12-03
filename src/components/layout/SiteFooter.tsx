import { business } from '@/data/business';
import { footerColumns } from '@/data/nav';

/** Port of the live theme's lib/structure/footer (markup and classes unchanged). */
export function SiteFooter() {
  const year = new Date().getFullYear();
  const { address, phone } = business;
  return (
    <footer className="bg-primary desktop:py-16 py-12 text-white">
      <div className="max-w-container tablet:px-6 desktop:px-8 container mx-auto px-4">
        <div className="tablet:grid-cols-2 desktop:grid-cols-5 desktop:gap-12 mb-12 grid grid-cols-1 gap-8">
          <div className="desktop:col-span-1">
            <a href="/" className="inline-block">
              <img
                src="/images/ethos-footer-logo.png"
                alt={business.logo.alt}
                className="h-auto max-w-[180px]"
              />
            </a>
            <p className="text-sm leading-relaxed">
              Ethos Structured Sober Living is an all male community in recovery located in the
              heart of West Los Angeles. Our primary purpose is to foster long-term sobriety through
              the cultivation of accountability, camaraderie, &amp; character development.
            </p>
          </div>

          {footerColumns.map((col) => (
            <div key={col.heading}>
              <h3 className="text-subtle text-lg font-bold">{col.heading}</h3>
              <ul className="mt-4 space-y-2 text-sm">
                {col.links.map((link) => (
                  <li key={link.href} className="menu-item">
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <div className="mb-6">
              <div className="mb-2 text-sm">Ethos Recovery is a proud member of</div>
              <img
                src="/images/culver-city-chamber.png"
                alt="Culver City Chamber of Commerce"
                className="h-auto max-w-[120px]"
              />
            </div>
            <div className="mb-6 space-y-3 text-sm">
              <div>
                <a
                  href={address.mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-highlight transition-colors"
                >
                  {address.street}
                  <br />
                  {`${address.locality}, ${address.region} ${address.postalCode}`}
                </a>
              </div>
              <div>
                <a href={phone.tel} className="hover:text-highlight transition-colors">
                  {phone.display}
                </a>
              </div>
            </div>
            {/* Social links are configured in WordPress but not shown on the live site. */}
            <div className="flex gap-4" />
          </div>
        </div>

        <div className="border-primary border-t pt-6">
          <p className="text-subtle tablet:text-left text-center text-sm">
            {/* one string: separate text nodes change the letter spacing slightly */}
            {`Copyright ©${year} ${business.legalName}`}
          </p>
        </div>
      </div>
    </footer>
  );
}
