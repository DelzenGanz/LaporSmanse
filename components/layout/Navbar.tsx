'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PlusCircle, Search, Menu, X, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import Button from '@/components/ui/Button';

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { href: '/', label: 'Beranda', icon: Search },
    { href: '/aduan/baru', label: 'Buat Aduan', icon: PlusCircle },
  ];

  return (
    <nav className="bg-surface border-b border-stone-200 sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="font-display font-bold text-xl text-espresso tracking-tight">
              Lapor<span className="text-tan">SMANSE</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <div className="flex items-center gap-6">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (pathname.startsWith('/track') && link.href === '/');
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-sm font-medium transition-colors hover:text-espresso ${
                      isActive ? 'text-espresso font-semibold' : 'text-muted'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-muted hover:bg-cream hover:text-ink transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden border-t border-stone-100 bg-surface">
          <div className="px-4 pt-2 pb-4 space-y-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (pathname.startsWith('/track') && link.href === '/');
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                    isActive ? 'bg-cream text-espresso' : 'text-muted hover:bg-cream/50 hover:text-ink'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-tan' : ''}`} />
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
