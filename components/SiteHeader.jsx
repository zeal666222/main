'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  CalendarCheck2,
  LogIn,
  Menu,
  Phone,
  UserRound,
  X,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useCurrency } from '@/lib/currency';

const primaryLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/packages-pricing', label: 'Services' },
  { href: '/research', label: 'Research' },
  { href: '/reviews', label: 'Reviews' },
  { href: '/contact', label: 'Contact' }
];

function isActive(pathname, href) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function SiteHeader() {
  const pathname = usePathname();
  const { user, isAdmin } = useAuth();
  const { currency, setCurrency } = useCurrency();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    const sync = (event) => setDrawerOpen(Boolean(event.detail?.open));
    window.addEventListener('ka:sidebar-state', sync);
    return () => window.removeEventListener('ka:sidebar-state', sync);
  }, []);

  const toggleMenu = () => {
    window.dispatchEvent(new CustomEvent('ka:toggle-sidebar'));
  };

  return (
    <>
      <div className="topbar">
        <div className="container-wide topbar-inner">
          <div className="topbar-mantra">
            <span className="deva" aria-hidden="true">॥ श्री गणेशाय नमः ॥</span>
            <span className="d-none d-lg-inline">Prayagraj Heritage · Since 2009</span>
          </div>
          <div className="topbar-meta">
            <a href="https://wa.me/918736066349" target="_blank" rel="noreferrer">
              <Phone size={14} aria-hidden="true" /> +91-8736066349
            </a>
            <a href="mailto:karmicascension@neelabhshivam.com">
              <span className="d-none d-sm-inline">karmicascension@neelabhshivam.com</span>
              <span className="d-sm-none">Email</span>
            </a>
            <div className="currency-switch" role="group" aria-label="Currency and region">
              <button
                type="button"
                className={currency === 'INR' ? 'active' : ''}
                onClick={() => setCurrency('INR')}
                aria-pressed={currency === 'INR'}
              >
                INR ₹
              </button>
              <button
                type="button"
                className={currency === 'USD' ? 'active' : ''}
                onClick={() => setCurrency('USD')}
                aria-pressed={currency === 'USD'}
              >
                USD $
              </button>
            </div>
          </div>
        </div>
      </div>

      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="container-wide header-inner">
          <button
            type="button"
            className="menu-toggle"
            onClick={toggleMenu}
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
            aria-controls="side-menu"
          >
            {drawerOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>

          <Link href="/" className="brand" aria-label="Karmic Ascension home">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="27" stroke="currentColor" strokeWidth="1.6" />
                <circle cx="32" cy="32" r="19" stroke="currentColor" strokeOpacity="0.55" strokeDasharray="3 4" />
                <path d="M32 7l13 25-13 25-13-25L32 7z" stroke="currentColor" strokeWidth="1.4" />
                <circle cx="32" cy="32" r="4.5" fill="currentColor" />
              </svg>
            </span>
            <span className="brand-text">
              <span className="brand-name">Karmic Ascension</span>
              <span className="brand-sub">Vedic Astrology™ · Neelabh Shivam Ji</span>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Primary navigation">
            {primaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${isActive(pathname, link.href) ? 'active' : ''}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <Link className="btn btn-primary btn-sm" href="/book-consultation">
              <CalendarCheck2 aria-hidden="true" />
              <span>Book Consultation</span>
            </Link>
            {user ? (
              <Link className="btn btn-secondary btn-sm" href="/dashboard">
                <UserRound aria-hidden="true" />
                <span>Portal</span>
              </Link>
            ) : (
              <Link className="btn btn-secondary btn-sm" href="/login">
                <LogIn aria-hidden="true" />
                <span>Sign In</span>
              </Link>
            )}
            {isAdmin && (
              <Link className="btn btn-ghost btn-sm" href="/admin" title="Admin CRM">
                <ShieldCheck aria-hidden="true" />
                <span>Admin</span>
              </Link>
            )}
          </div>
        </div>
      </header>
    </>
  );
}