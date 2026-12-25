// Single source for header and footer links. Remove any entry whose page is not built:
// verify_site.mjs reports dead links as blockers.
import type { FooterColumn } from '../components/Footer.astro';
import type { NavItem } from '../components/Header.astro';

export const navItems: NavItem[] = [
  { label: 'Products', href: '/products/' },
  { label: 'OEM / ODM', href: '/oem-odm/' },
  { label: 'Quality', href: '/quality/' },
  { label: 'About', href: '/about/' },
  { label: 'News', href: '/news/' },
];

export const footerColumns: FooterColumn[] = [
  { heading: 'Products', links: [{ label: 'All products', href: '/products/' }, { label: 'OEM / ODM', href: '/oem-odm/' }] },
  { heading: 'Company', links: [{ label: 'About', href: '/about/' }, { label: 'Quality & certifications', href: '/quality/' }, { label: 'News', href: '/news/' }] },
  { heading: 'Contact', links: [{ label: 'Request a quote', href: '/contact/' }] },
];

export const rfqCta = { label: 'Request a quote', href: '/contact/' };
