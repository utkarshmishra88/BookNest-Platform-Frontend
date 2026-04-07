import React from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Github, Twitter, Instagram } from 'lucide-react'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="relative mt-24 border-t border-white/15 bg-ink-900/50">
      <div className="absolute inset-0 bg-paper opacity-20 pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4 group">
              <div className="w-8 h-8 rounded-lg bg-amber-600/20 border border-amber-600/40 flex items-center justify-center">
                <BookOpen size={16} className="text-amber-600" />
              </div>
              <span className="font-display text-lg font-semibold text-cream-100">
                Book<span className="text-amber-600">Nest</span>
              </span>
            </Link>
            <p className="text-xs text-cream-200/70 font-sans leading-relaxed max-w-[180px]">
              Your premium digital bookstore. Discover your next great read.
            </p>
            <div className="flex items-center gap-3 mt-5">
              {[Github, Twitter, Instagram].map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 rounded-lg border border-white/15 flex items-center justify-center text-cream-200/60 hover:text-white hover:border-white/40 transition-all">
                  <Icon size={14} />
                </a>
              ))}
            </div>
          </div>

          {[
            { title: 'Discover', links: [{ label: 'Catalogue', to: '/shop' }, { label: 'New Arrivals', to: '/shop?sort=new' }, { label: 'Best Sellers', to: '/shop?sort=popular' }, { label: 'Categories', to: '/shop' }] },
            { title: 'Account',  links: [{ label: 'My Profile', to: '/profile' }, { label: 'Orders', to: '/orders' }, { label: 'Wishlist', to: '/wishlist' }, { label: 'Wallet', to: '/wallet' }] },
            { title: 'Help',     links: [{ label: 'About', to: '#' }, { label: 'Contact', to: '#' }, { label: 'Returns', to: '#' }, { label: 'Privacy', to: '#' }] },
          ].map(col => (
            <div key={col.title}>
              <h4 className="text-xs font-sans font-semibold text-cream-200/60 uppercase tracking-wider mb-4">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map(l => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm text-cream-200/70 hover:text-white font-sans transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="divider" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-cream-200/50 font-sans">
            © {year} BookNest. All rights reserved.
          </p>
          <p className="text-xs text-cream-200/50 font-sans">
            Built with Spring Boot + React
          </p>
        </div>
      </div>
    </footer>
  )
}
