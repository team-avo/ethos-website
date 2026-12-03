import Script from 'next/script';
import { MapPinIcon, PhoneIcon } from '@/components/icons';
import { PageShell } from '@/components/layout/PageShell';
import { business } from '@/data/business';
import { metadataFor } from '@/lib/head';

export const metadata = metadataFor('/contact/');

const FORM_ID = '9vtER8qy62NY25LptzzK';

/** Port of the live theme's lib/structure/contact, with the GoHighLevel form. */
export default function ContactPage() {
  const { address, phone } = business;
  return (
    <PageShell path="/contact/" page="contact">
      <section>
        <div className="max-w-container mx-auto px-4 tablet:px-6 desktop:px-8">
          <h1>Get In Touch</h1>
          <div className="grid tablet:grid-cols-2 gap-12 desktop:gap-16 items-start mt-12">
            <div>
              <div className="rounded-16 overflow-hidden">
                <iframe
                  src={address.mapEmbed}
                  width="100%"
                  height="400"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={`${business.name} | ${business.tagline} location map`}
                />
              </div>
              <div className="mt-8 flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <span
                    className="flex shrink-0 items-center justify-center size-8 rounded-full border border-highlight text-highlight"
                    aria-hidden="true"
                  >
                    <PhoneIcon className="w-4 h-4" />
                  </span>
                  <a
                    href={phone.tel}
                    className="font-semibold hover:text-highlight focus:text-highlight focus:outline-none transition-colors duration-300"
                  >
                    {phone.display}
                  </a>
                </div>
                <div className="flex items-start gap-4">
                  <span
                    className="flex shrink-0 items-center justify-center size-8 rounded-full border border-highlight text-highlight mt-1"
                    aria-hidden="true"
                  >
                    <MapPinIcon className="w-4 h-4" />
                  </span>
                  <address className="not-italic leading-relaxed">
                    {address.street}
                    <br />
                    {`${address.locality}, ${address.region} ${address.postalCode}`}
                  </address>
                </div>
              </div>
            </div>
            <div className="prose max-w-none">
              <p className="n-mt-0 has-lg-font-size">
                Contact us to schedule an assessment or a tour of our residence.
              </p>
              <iframe
                src={`https://api.leadconnectorhq.com/widget/form/${FORM_ID}`}
                style={{ width: '100%', height: '100%', border: 'none', borderRadius: 8 }}
                id={`inline-${FORM_ID}`}
                data-layout="{'id':'INLINE'}"
                data-trigger-type="alwaysShow"
                data-trigger-value=""
                data-activation-type="alwaysActivated"
                data-activation-value=""
                data-deactivation-type="neverDeactivate"
                data-deactivation-value=""
                data-form-name="Contact From"
                data-height="1138"
                data-layout-iframe-id={`inline-${FORM_ID}`}
                data-form-id={FORM_ID}
                title="Contact From"
              />
              {/* GoHighLevel's script sizes the form's frame to its content. */}
              <Script src="https://link.msgsndr.com/js/form_embed.js" strategy="afterInteractive" />
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
