import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePreferences } from '../context/PreferencesContext';
import { BrandLogoMark } from './ClayIcons';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Header() {
  const { theme, toggleTheme } = usePreferences();
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/tools', label: t.nav.allTools, end: false },
    { to: '/categories', label: t.nav.categories, end: false },
    { to: '/favorites', label: t.nav.favorites, end: false },
  ];

  return (
    <header className="sticky top-0 z-50 glass-nav border-b border-[#E5E7F4] dark:border-[#24273C] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Brand Zone */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:rounded-xl"
        >
          <BrandLogoMark className="w-8 h-8 shrink-0" />
          <span className="font-display font-extrabold text-lg tracking-tight text-[#14162B] dark:text-[#F3F4FC]">
            {t.common.brandName}
          </span>
        </Link>

        {/* Navigation Zone */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-7" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = item.end
              ? location.pathname === '/'
              : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#6C4DFF] dark:text-[#A78BFA]'
                    : 'text-[#4E5370] dark:text-[#B4B9D4] hover:text-[#14162B] dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute left-0 right-0 -bottom-[21px] h-0.5 rounded-full bg-[#6C4DFF] dark:bg-[#A78BFA]"
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Action Zone */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:block">
            <LanguageSwitcher variant="header" />
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.common.lightMode : t.common.darkMode}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#4E5370] dark:text-[#CBD0EA] hover:bg-[#ECEEF9] dark:hover:bg-[#23263B] transition-colors shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? t.common.closeMenu : t.common.openMenu}
            aria-expanded={menuOpen}
            className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center text-[#4E5370] dark:text-[#CBD0EA] hover:bg-[#ECEEF9] dark:hover:bg-[#23263B] transition-colors shrink-0 cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Mobile navigation"
            className="md:hidden overflow-hidden border-t border-[#E5E7F4] dark:border-[#24273C] bg-white dark:bg-[#141624]"
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#F1EDFF] dark:bg-[#242044] text-[#6C4DFF] dark:text-[#A78BFA]'
                        : 'text-[#3F4462] dark:text-[#CBD0EA] hover:bg-[#F5F6FC] dark:hover:bg-[#1D2033]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <LanguageSwitcher variant="mobile" onSelect={() => setMenuOpen(false)} />
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
