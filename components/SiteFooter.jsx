import Link from 'next/link';
import { Camera, Play, Globe, Phone, Mail, MapPin } from 'lucide-react';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container-wide">
        <div className="footer-grid">
          <div>
            <div className="brand" style={{ marginBottom: '1rem' }}>
              <span className="brand-mark" aria-hidden="true">
                <svg viewBox="0 0 64 64" fill="none">
                  <circle cx="32" cy="32" r="27" stroke="currentColor" strokeWidth="1.6" />
                  <circle cx="32" cy="32" r="19" stroke="currentColor" strokeOpacity="0.55" strokeDasharray="3 4" />
                  <path d="M32 7l13 25-13 25-13-25L32 7z" stroke="currentColor" strokeWidth="1.4" />
                  <circle cx="32" cy="32" r="4.5" fill="currentColor" />
                </svg>
              </span>
              <span className="brand-text">
                <span className="brand-name" style={{ color: '#fff8ee' }}>Karmic Ascension</span>
                <span className="brand-sub">Vedic Astrology™ · Neelabh Shivam Ji</span>
              </span>
            </div>
            <p className="deva" style={{ fontFamily: 'var(--font-deva)', fontSize: '0.95rem', color: '#f0ddcf' }}>
              गुरुर्ब्रह्मा गुरुर्विष्णुः गुरुर्देवो महेश्वरः ।<br />
              गुरुः साक्षात् परं ब्रह्म तस्मै श्री गुरवे नमः ॥
            </p>
            <p style={{ fontSize: '0.85rem' }}>
              Fear-free, practical Jyotish for individuals, families and founders across India and the global diaspora.
            </p>
            <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1rem' }}>
              <a href="https://instagram.com/karmic_ascension_vedic_astro" target="_blank" rel="noreferrer" aria-label="Instagram" style={{ border: '1px solid rgba(245,158,11,.4)', borderRadius: '10px', padding: '0.55rem' }}>
                <Camera size={18} />
              </a>
              <a href="https://youtube.com/@karmicascension" target="_blank" rel="noreferrer" aria-label="YouTube" style={{ border: '1px solid rgba(245,158,11,.4)', borderRadius: '10px', padding: '0.55rem' }}>
                <Play size={18} />
              </a>
              <a href="https://facebook.com/karmicascension" target="_blank" rel="noreferrer" aria-label="Facebook" style={{ border: '1px solid rgba(245,158,11,.4)', borderRadius: '10px', padding: '0.55rem' }}>
                <Globe size={18} />
              </a>
            </div>
          </div>

          <div>
            <h4>Explore</h4>
            <ul>
              <li><Link href="/about">About Neelabh Ji</Link></li>
              <li><Link href="/gallery">Gallery &amp; Media</Link></li>
              <li><Link href="/research">Published Research</Link></li>
              <li><Link href="/packages-pricing">Packages &amp; Pricing</Link></li>
              <li><Link href="/reviews">Client Reviews</Link></li>
              <li><Link href="/contact">Contact &amp; Hours</Link></li>
            </ul>
          </div>

          <div>
            <h4>Consultations</h4>
            <ul>
              <li><Link href="/pending-karma">Pending Karma</Link></li>
              <li><Link href="/full-consultation">Full Consultation</Link></li>
              <li><Link href="/astrology-business">Business Astrology</Link></li>
              <li><Link href="/numerology-personal">Personal Numerology</Link></li>
              <li><Link href="/marriage-kundli">Marriage &amp; Kundli</Link></li>
              <li><Link href="/muhurat">Muhurat &amp; Date Check</Link></li>
            </ul>
          </div>

          <div>
            <h4>Contact &amp; Booking</h4>
            <ul>
              <li><Link href="/book-consultation">Book a Consultation</Link></li>
              <li><Link href="/dashboard">Client Portal</Link></li>
              <li><a href="https://wa.me/918736066349" target="_blank" rel="noreferrer"><Phone size={14} style={{ verticalAlign: '-2px', marginRight: '0.35rem' }} />WhatsApp: +91-8736066349</a></li>
              <li><a href="mailto:karmicascension@neelabhshivam.com"><Mail size={14} style={{ verticalAlign: '-2px', marginRight: '0.35rem' }} />karmicascension@neelabhshivam.com</a></li>
              <li><MapPin size={14} style={{ verticalAlign: '-2px', marginRight: '0.35rem' }} />Prayagraj, Uttar Pradesh, India</li>
              <li style={{ marginTop: '0.8rem' }}>
                <a
                  href="https://varta.astrosage.com/astrologer/neelabhastro3454"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-gold btn-sm"
                >
                  AstroSage Varta Profile
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Karmic Ascension – Vedic Astrology™. All rights reserved.{' '}
            Guru-Parampara Jyotish Researcher & Vedic Astrology Practitioner (Est. 2009 / Formal Lineage 2019).
          </span>
          <span>
            Interpretive spiritual &amp; strategic guidance. Does not replace licensed medical, legal, financial or professional advice.
          </span>
        </div>
      </div>
    </footer>
  );
}