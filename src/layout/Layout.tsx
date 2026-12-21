import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Eye, Menu, X, ShoppingCart, ShieldCheck } from 'lucide-react';
import { AuthModal } from '../AuthModal';
import { useStore } from '../lib/store';

export function Layout() {
  const { user, cartCount, logout } = useStore();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Catalog & Pricing', path: '/catalog' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' },
    { name: 'Eye Care Guide', path: '/eye-care-guide' },
    ...(user?.role === 'admin' ? [{ name: 'Admin', path: '/admin' }] : []),
  ];

  const handleAuth = () => {
    if (user) logout();
    else setIsAuthOpen(true);
  };

  return (
    <div className="min-h-screen bg-brand-dark text-slate-100 selection:bg-brand-blue selection:text-white flex flex-col">
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      {/* Sticky Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-brand-dark/85 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-blue to-brand-cyan flex items-center justify-center shadow-lg shadow-brand-blue/30">
              <Eye className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-2xl tracking-tight text-brand-sage">
              Ocu<span className="text-brand-blue">Nano</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`transition-colors hover:text-brand-blue ${
                  location.pathname === link.path ? 'text-brand-blue font-semibold' : ''
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Link
              to="/cart"
              className="relative p-2.5 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-brand-sage transition-colors"
              aria-label="Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-brand-blue text-white text-xs font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="p-2.5 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-brand-sage transition-colors"
                aria-label="Admin panel"
              >
                <ShieldCheck className="w-5 h-5" />
              </Link>
            )}
            <button
              onClick={handleAuth}
              className="relative group overflow-hidden rounded-full p-[1px]"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-brand-blue to-brand-cyan rounded-full"></span>
              <span className="relative px-6 py-2.5 rounded-full bg-[#0a0a0a] text-white font-medium text-sm transition-all group-hover:bg-opacity-90">
                {user ? `Sign Out (${user.name.split(' ')[0]})` : 'Sign In'}
              </span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg bg-slate-800 text-slate-300"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-900 border-b border-slate-800 px-6 py-6 space-y-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-base font-medium text-slate-300 hover:text-brand-blue"
              >
                {link.name}
              </Link>
            ))}
            <button
              onClick={() => { setMobileMenuOpen(false); handleAuth(); }}
              className="w-full py-3 rounded-xl bg-brand-blue text-white font-medium text-center"
            >
              {user ? `Sign Out (${user.name.split(' ')[0]})` : 'Sign In'}
            </button>
            <Link
              to="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-3 rounded-xl bg-slate-800 text-brand-sage font-medium flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-5 h-5" /> Cart ({cartCount})
            </Link>
          </div>
        )}
      </header>

      {/* Main Content Outlet */}
      <main className="flex-grow pt-20">
        <Outlet context={{ setIsAuthOpen }} />
      </main>

      {/* Legal/Utility Footer */}
      <footer className="py-16 border-t border-slate-800/80 bg-brand-dark">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-brand-blue" />
              <span className="font-bold text-lg text-brand-sage">OcuNano Labs</span>
            </div>
            <p className="text-slate-400 text-sm">
                DOOR NO : 103-7-114 , BESIDE RAJAVOLU AMG HOSPITAL , RAJAMAHENDRAVARAM RURAL, EAST GODAVARI ,533124
              </p>
              <p className="text-slate-400 text-sm">
                Phone: 9703731199
              </p>
          </div>

          <div>
            <h4 className="font-semibold text-brand-sage mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              {navLinks.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="hover:text-brand-blue transition-colors">{link.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-brand-sage mb-4">Clinical & Legal</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/privacy" className="hover:text-brand-blue transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-brand-blue transition-colors">Terms of Service</Link></li>
              <li><Link to="/fda-compliance" className="hover:text-brand-blue transition-colors">FDA Compliance</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold text-brand-sage">Newsletter & Updates</h4>
            <p className="text-slate-400 text-sm">Subscribe for clinical whitepapers and product drops.</p>
            <form onSubmit={(e) => { e.preventDefault(); alert('Subscribed successfully!'); }} className="flex gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-brand-sage placeholder-slate-500 focus:outline-none focus:border-brand-blue flex-grow"
                required
              />
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-brand-blue text-white font-medium text-sm hover:bg-brand-blue/90">
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-slate-800/50 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Dwaraka Medical Agencies. All rights reserved.</p>
          <p>DOOR NO : 103-7-114 , BESIDE RAJAVOLU AMG HOSPITAL , RAJAMAHENDRAVARAM RURAL, EAST GODAVARI ,533124</p>
        </div>
      </footer>
    </div>
  );
}
