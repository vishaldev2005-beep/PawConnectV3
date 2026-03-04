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

          {/* Contact Us */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Contact Us
            </h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-gray-400">
                <svg className="h-4 w-4 shrink-0 text-amber-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
                </svg>
                <a href="tel:+917736676528" className="hover:text-amber-500 transition-colors">
                  +91 77366 76528
                </a>
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-400">
                <svg className="h-4 w-4 shrink-0 text-amber-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                </svg>
                <a href="mailto:info@pawconnect.org" className="hover:text-amber-500 transition-colors">
                  info@pawconnect.org
                </a>
              </li>
            </ul>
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
