import { PhoneIcon } from '@/components/icons';
import { business } from '@/data/business';

/** Port of the live theme's cta/call-button: full-width amber bar below 1024px. */
export function PhoneCtaBar() {
  return (
    <a
      data-label="cta/call-button"
      href={business.phone.tel}
      aria-label={`Call us at ${business.phone.display}`}
      className="desktop:hidden bg-call fixed inset-x-0 bottom-0 z-90 flex items-center justify-center gap-4 py-4 text-2xl font-semibold text-white"
    >
      <span aria-hidden="true">
        <PhoneIcon className="size-8" />
      </span>
      <span>{business.phone.display}</span>
    </a>
  );
}
