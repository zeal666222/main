'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  CalendarPlus,
  Compass,
  Grid3X3,
  HeartHandshake,
  Home,
  Images,
  LayoutDashboard,
  Mail,
  Orbit,
  Phone,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UserRound,
  X
} from 'lucide-react';
import { useAuth } from '@/lib/auth';

const groups = [
  {
    title: 'Sacred Home & Lineage',
    links: [
      { href: '/', label: 'Home', icon: Home },
      { href: '/about', label: 'About Astro Neelabh Shivam Ji', icon: UserRound },
      { href: '/about-me', label: 'About Me', icon: UserRound },
      { href: '/gallery', label: 'Gallery & Media', icon: Images },
      { href: '/research', label: 'Published Research', icon: BookOpen },
      { href: '/blog', label: 'Vedic Journal / Blog', icon: BookOpen },
      { href: '/reviews', label: '97 Google Reviews', icon: Star }
    ]
  },
  {
    title: 'Individual Astrology & Karma',
    links: [
      { href: '/pending-karma', label: 'Pending Karma', icon: Compass },
      { href: '/full-consultation', label: 'Full Consultation', icon: Orbit },
      { href: '/astrology-individual', label: 'Individual Astrology', icon: ScanSearch },
      { href: '/marriage-kundli', label: 'Marriage & Kundli', icon: HeartHandshake },
      { href: '/career-wealth', label: 'Career & Wealth', icon: TrendingUp },
      { href: '/birth-time-rectification', label: 'BTR & Prashna', icon: Compass }
    ]
  },
  {
    title: 'Business, Founders & Vastu',
    links: [
      { href: '/astrology-business', label: 'Business Astrology', icon: BriefcaseBusiness },
      { href: '/numerology-business', label: 'Business Numerology', icon: BriefcaseBusiness },
      { href: '/muhurat', label: 'Muhurat & Date Check', icon: CalendarPlus },
      { href: '/vastu-energy', label: 'Vastu & Energy', icon: Home }
    ]
  },
  {
    title: 'Numerology & Free AI Tools',
    links: [
      { href: '/numerology-personal', label: 'Personal Numerology', icon: Grid3X3 },
      { href: '/tools-numerology', label: 'Lo Shu Calculator', icon: Grid3X3 },
      { href: '/tools-horoscope', label: 'Daily Rashi', icon: Sparkles }
    ]
  },
  {
    title: 'Packages, Trust & Portals',
    links: [
      { href: '/packages-pricing', label: 'Packages & Pricing', icon: ShieldCheck },
      { href: '/book-consultation', label: 'Book Consultation', icon: CalendarPlus },
      { href: '/dashboard', label: 'Client Portal', icon: LayoutDashboard },
      { href: '/admin', label: 'Admin CRM & CMS', icon: ShieldCheck }
    ]
  }
];

export default function SideMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { isAdmin } = useAuth();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onToggle = () => setOpen((current) => !current);
    const onOpen = () => setOpen(true);
    const onClose = () => setOpen(false);
    window.addEventListener('ka:toggle-sidebar', onToggle);
    window.addEventListener('ka:open-sidebar', onOpen);
    window.addEventListener('ka:close-sidebar', onClose);
    return () => {
      window.removeEventListener('ka:toggle-sidebar', onToggle);
      window.removeEventListener('ka:open-sidebar', onOpen);
      window.removeEventListener('ka:close-sidebar', onClose);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('nav-open', open);
    window.dispatchEvent(new CustomEvent('ka:sidebar-state', { detail: { open } }));
  }, [open]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <div
        className={`drawer-scrim ${open ? 'visible' : ''}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <aside id="side-menu" className={`side-rail ${open ? 'open' : ''}`} aria-label="Primary navigation">
        <button
          type="button"
          className="menu-close"
          onClick={() => setOpen(false)}
          aria-label="Close navigation menu"
        >
          <X size={20} />
        </button>
        <Link href="/" className="rail-brand" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="27" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="32" cy="32" r="19" stroke="currentColor" strokeOpacity="0.55" strokeDasharray="3 4" />
              <path d="M32 7l13 25-13 25-13-25L32 7z" stroke="currentColor" strokeWidth="1.4" />
              <circle cx="32" cy="32" r="4.5" fill="currentColor" />
            </svg>
          </span>
          <span>
            <span className="brand-name">Karmic Ascension</span>
            <span className="brand-sub">Vedic Astrology™ · Prayagraj</span>
          </span>
        </Link>

        <div className="rail-nav">
          {isAdmin && (
            <Link
              href="/admin"
              className="rail-link"
              onClick={() => setOpen(false)}
              style={{ marginBottom: '0.6rem', background: 'rgba(245,158,11,0.12)', borderRadius: '10px' }}
            >
              <ShieldCheck size={18} />
              <span>Admin Panel</span>
            </Link>
          )}
          {groups.map((group) => (
            <div className="rail-group" key={group.title}>
              <div className="rail-group-title">{group.title}</div>
              {group.links
                .filter((link) => link.href !== '/admin' || isAdmin)
                .map((link) => {
                  const Icon = link.icon;
                  const active = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`rail-link ${active ? 'active' : ''}`}
                      onClick={() => setOpen(false)}
                    >
                      <Icon aria-hidden="true" />
                      <span>{link.label}</span>
                      <ArrowUpRight className="ml-auto" size={14} aria-hidden="true" />
                    </Link>
                  );
                })}
            </div>
          ))}
        </div>

        <div className="rail-foot">
          <div className="rail-contact">
            <div className="rail-contact-row">
              <Phone size={15} aria-hidden="true" />
              <span>+91-8736066349</span>
            </div>
            <div className="rail-contact-row">
              <Mail size={15} aria-hidden="true" />
              <span>karmicascension@neelabhshivam.com</span>
            </div>
          </div>
          <Link className="btn btn-gold btn-sm" href="/book-consultation" onClick={() => setOpen(false)}>
            Book Consultation
          </Link>
        </div>
      </aside>
    </>
  );
}