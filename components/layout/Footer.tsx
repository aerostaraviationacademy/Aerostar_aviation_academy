'use client'

import { assets } from '../../data/assets'
import { contactCopy, site } from '../../data/content'
import PreviewLink from './PreviewLink'

const exploreCols = [
  [
    { label: 'Home', href: '/' },
    { label: 'Placements', href: '/placements' },
    { label: 'About Us', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],
  [
    { label: 'Courses', href: '/courses' },
    { label: 'Our Centres', href: '/franchise' },
    { label: 'Blogs', href: '/blogs' },
    { label: 'Apply', href: '/apply' },
  ],
] as const

const socialLinks = [
  {
    label: 'Facebook',
    href: `https://www.facebook.com${contactCopy.social.facebook}`,
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d="M14 13.5h2.5l1-4H14V7.5c0-1.03.03-1.67 1.67-1.67H17.5V2.14A26.1 26.1 0 0 0 14.89 2C12.01 2 10 3.77 10 7.15V9.5H7.5v4H10V22h4z"
        />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: `https://www.instagram.com/${contactCopy.social.instagram.replace(/^@/, '')}/`,
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3zm10.25 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10m0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6"
        />
      </svg>
    ),
  },
  {
    label: 'YouTube',
    href: `https://www.youtube.com/channel/${contactCopy.social.youtube.replace(/^\//, '')}`,
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.5 31.5 0 0 0 0 12a31.5 31.5 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.5 31.5 0 0 0 24 12a31.5 31.5 0 0 0-.5-5.8M9.75 15.5v-7l6.2 3.5z"
        />
      </svg>
    ),
  },
] as const

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer bg-navy-deep text-surface">
      <div className="shell-footer-inner">
        <div className="footer-main">
          <div className="footer-brand">
            <PreviewLink to="/" className="footer-brand__logo-link" aria-label={site.name}>
              <img
                src={assets.footerLogo}
                alt=""
                className="footer-brand__logo"
                width={220}
                height={60}
                loading="lazy"
                decoding="async"
              />
            </PreviewLink>
            <p className="footer-brand__text">
              Gujarat&apos;s leading institute for Aviation, Hospitality, and Tours &amp; Travel.
              NSDC &amp; Skill India approved — 20,000+ students placed.
            </p>
          </div>

          <div className="footer-explore">
            <h2 className="footer-heading">
              <span className="footer-heading__dot" aria-hidden="true" />
              Explore
            </h2>
            <nav className="footer-explore-links" aria-label="Footer">
              {exploreCols.map((col) => (
                <div key={col[0].href} className="footer-explore-col">
                  {col.map((link) => (
                    <PreviewLink key={link.href} to={link.href} className="footer-link">
                      {link.label}
                    </PreviewLink>
                  ))}
                </div>
              ))}
            </nav>
          </div>

          <div className="footer-contact">
            <h2 className="footer-heading">
              <span className="footer-heading__dot" aria-hidden="true" />
              Get in touch
            </h2>
            <ul className="footer-contact-list">
              <li className="footer-contact-item">
                <span className="footer-contact-label">WhatsApp</span>
                <a
                  className="footer-link"
                  href={`https://wa.me/${contactCopy.whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {contactCopy.whatsapp}
                </a>
              </li>
              <li className="footer-contact-item">
                <span className="footer-contact-label">Email</span>
                <a className="footer-link" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </li>
              <li className="footer-contact-item">
                <span className="footer-contact-label">Visit</span>
                <p className="footer-contact-address">{contactCopy.corporateOffice}</p>
              </li>
            </ul>
            <nav className="footer-social" aria-label="Social media">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  className="footer-social__link"
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.label}
                >
                  {link.icon}
                </a>
              ))}
            </nav>
          </div>
        </div>

        <div className="footer-legal">
          <p className="footer-legal-copy">
            © {year} {site.name}. All rights reserved.
          </p>
          <PreviewLink to="/privacy-policy" className="footer-link footer-legal__privacy">
            Privacy Policy
          </PreviewLink>
        </div>
      </div>
    </footer>
  )
}
