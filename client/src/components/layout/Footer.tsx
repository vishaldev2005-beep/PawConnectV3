'use client';

import Link from 'next/link';

const quickLinks = [
  { href: '/report', label: 'Report a Stray' },
  { href: '/adoptions', label: 'Adopt a Dog' },
  { href: '/surrender', label: 'Surrender' },
  { href: '/donate', label: 'Donate' },
  { href: '/stories', label: 'Stories' },
  { href: '/track', label: 'Track a Case' },
];

const infoLinks = [
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact' },
  { href: '/privacy', label: 'Privacy Policy' },
];

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Branding */}
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <svg
                className="h-8 w-8 text-amber-500"
                viewBox="0 0 24 24"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <ellipse cx="7.5" cy="4.5" rx="2" ry="2.5" />
                <ellipse cx="16.5" cy="4.5" rx="2" ry="2.5" />
                <ellipse cx="4" cy="9.5" rx="2" ry="2.5" />
                <ellipse cx="20" cy="9.5" rx="2" ry="2.5" />
                <path d="M12 21c-4.5 0-7-3-7-6 0-2.5 2-5 4-6.5a5.5 5.5 0 0 1 6 0c2 1.5 4 4 4 6.5 0 3-2.5 6-7 6z" />
              </svg>
              <span className="text-xl font-bold text-white">
                Paw<span className="text-amber-500">Connect</span>
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Connecting hearts with paws. We help rescue, rehabilitate, and rehome
              stray dogs through community-powered reporting and adoption.
            </p>
            <p className="text-sm text-amber-500 font-medium italic">
              Made with love for strays
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-amber-500 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Information
            </h3>
            <ul className="space-y-2">
              {infoLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-amber-500 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-6">
              <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">
                Get in Touch
              </h3>
              <p className="text-sm text-gray-400">
                Have questions? Reach out to us at{' '}
                <a
                  href="mailto:info@pawconnect.org"
                  className="text-amber-500 hover:text-amber-400 transition-colors"
                >
                  info@pawconnect.org
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} PawConnect. All rights reserved.
          </p>
          <p className="text-sm text-gray-500">
            A project by students of Toc H Institute of Science &amp; Technology
          </p>
        </div>
      </div>
    </footer>
  );
}
