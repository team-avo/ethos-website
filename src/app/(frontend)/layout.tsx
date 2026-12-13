import { SiteDocument, siteMetadata } from '@/components/layout/SiteDocument';

// Pages are static; refresh them daily so the footer's copyright year stays current.
export const revalidate = 86400;

export const metadata = siteMetadata;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return <SiteDocument>{children}</SiteDocument>;
}
