import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  User,
  Users,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const GUEST_LINKS = [
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Matching Logic', href: '/#matching' },
  { label: 'Features', href: '/#features' },
  { label: 'FAQ', href: '/#faq' }
];

const AUTH_NAV_LINKS = [
  { label: 'Dashboard', shortLabel: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Browse Profiles', shortLabel: 'Browse', to: '/browse', icon: Compass },
  { label: 'Connections', shortLabel: 'Connections', to: '/connections', icon: Users },
  { label: 'Chat', shortLabel: 'Chat', to: '/chat', icon: MessageSquare },
  { label: 'Profile', shortLabel: 'Profile', to: '/profile', icon: User }
];

/**
 * Responsive navigation bar tailored for Desktop (>=1024px), Tablet (768px-1023px),
 * and Mobile (<768px) across both guest and authenticated views.
 */
function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isRouteActive = (to) =>
    to === '/chat' ? pathname.startsWith('/chat') : pathname === to;

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-indigo-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          to={isAuthenticated ? '/dashboard' : '/'}
          className="flex shrink-0 items-center gap-2.5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Peer<span className="text-indigo-600">Sync</span>
          </span>
        </Link>

        {/* Guest Links: Visible cleanly on Tablet (md) and Desktop (lg+) */}
        {!isAuthenticated && (
          <nav className="hidden items-center gap-4 md:flex lg:gap-7">
            {GUEST_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}

        {/* Authenticated Links: Full bar on Desktop (lg+) */}
        {isAuthenticated && (
          <nav className="hidden items-center gap-1 lg:flex">
            {AUTH_NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-indigo-50/60 hover:text-indigo-700'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Desktop & Tablet Actions */}
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              {/* Tablet Quick Shortcuts (md only: 768px-1023px) */}
              <div className="hidden items-center gap-1.5 md:flex lg:hidden">
                {AUTH_NAV_LINKS.slice(0, 4).map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'text-slate-600 hover:bg-indigo-50/60 hover:text-indigo-700'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      {item.shortLabel}
                    </Link>
                  );
                })}
              </div>

              {/* Desktop User Badge + Log Out (lg+) */}
              <div className="hidden items-center gap-3 lg:flex">
                <span className="hidden max-w-[140px] truncate text-sm font-medium text-slate-600 xl:inline">
                  Hi, <span className="font-semibold text-slate-900">{user?.name}</span>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <LogOut className="h-4 w-4" />
                  Log Out
                </button>
              </div>

              {/* Mobile (<md) & Tablet (md-lg) Drawer Toggle */}
              <button
                type="button"
                aria-label="Toggle navigation menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-600 lg:hidden"
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </>
          ) : (
            <>
              {/* Guest Actions: Tablet (md) and Desktop (lg+) */}
              <div className="hidden items-center gap-2.5 md:flex">
                <Link
                  to="/login"
                  className="whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold text-indigo-600 transition-colors hover:bg-indigo-50"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="whitespace-nowrap rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-700"
                >
                  Get Started
                </Link>
              </div>

              {/* Guest Mobile (<md) Hamburger Toggle */}
              <button
                type="button"
                aria-label="Toggle navigation menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-600 md:hidden"
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Responsive Drawer Menu */}
      {menuOpen && (
        <div
          className={`border-t border-indigo-100 bg-white px-4 py-4 sm:px-6 ${
            isAuthenticated ? 'lg:hidden' : 'md:hidden'
          }`}
        >
          {isAuthenticated ? (
            <div className="space-y-2">
              <div className="mb-3 flex items-center justify-between rounded-xl bg-indigo-50/70 px-3.5 py-2.5 text-xs font-medium text-indigo-900">
                <span>
                  Signed in as <span className="font-bold">{user?.name}</span>
                </span>
                <span className="truncate pl-2 text-indigo-600">{user?.email}</span>
              </div>

              <div className="grid gap-1.5 sm:grid-cols-2">
                {AUTH_NAV_LINKS.map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-200 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              <div className="border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <LogOut className="h-4 w-4" />
                  Log Out
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {GUEST_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600"
                >
                  {item.label}
                </a>
              ))}
              <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-xl border border-indigo-200 px-4 py-2.5 text-center text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Get Started
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export default Navbar;
