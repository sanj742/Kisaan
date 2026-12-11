import { useTranslation } from "../i18n";
import { useState } from "react";
import {
  Bell,
  Sun,
  Moon,
  Globe,
  Menu,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useApp } from "../context/useApp";
const Header = () => {
  const t = useTranslation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [languagesOpen, setLanguagesOpen] = useState(false);
  const {
    currentUser,
    language,
    setLanguage,
    cart,
    theme,
    toggleTheme,
    cartError,
    dismissCartError,
  } = useApp();
  const location = useLocation();
  const languages = [
    {
      code: "en",
      name: "English",
    },
    {
      code: "hi",
      name: "हिंदी",
    },
    {
      code: "mr",
      name: "मराठी",
    },
    {
      code: "ta",
      name: "தமிழ்",
    },
    {
      code: "te",
      name: "తెలుగు",
    },
    {
      code: "bn",
      name: "বাংলা",
    },
  ];
  const navLinks = [
    {
      name: "Marketplace",
      href: "/marketplace",
    },
    {
      name: "Dashboard",
      href: "/dashboard",
    },
    {
      name: "Weather",
      href: "/weather",
    },
    {
      name: "Schemes",
      href: "/schemes",
    },
    {
      name: "Banking",
      href: "/banking",
    },
  ];
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">{t("KM")}</span>
            </div>
            <span className="font-bold text-xl text-gray-900">
              {t("Kisaan Mitra")}
            </span>
          </Link>
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${location.pathname === link.href ? "text-primary-600 bg-primary-50" : "text-gray-700 hover:text-primary-600 hover:bg-gray-50"}`}
              >
                {t(link.name)}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="relative">
              <button
                aria-label={t("Select language")}
                aria-expanded={languagesOpen}
                onClick={() => setLanguagesOpen(!languagesOpen)}
                className="flex items-center space-x-1 text-gray-700 hover:text-primary-600 transition-colors"
              >
                <Globe className="w-5 h-5" />
                <span className="hidden sm:block text-sm">
                  {languages.find((option) => option.code === language)?.name}
                </span>
              </button>
              {languagesOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border">
                  {languages.map((option) => (
                    <button
                      key={option.code}
                      onClick={() => {
                        setLanguage(option.code);
                        setLanguagesOpen(false);
                      }}
                      className={`block w-full px-4 py-2 text-left text-sm hover:bg-gray-50 ${language === option.code ? "text-primary-600 bg-primary-50" : "text-gray-700"}`}
                    >
                      {option.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              aria-label={t(theme === "dark" ? "Light theme" : "Dark theme")}
              aria-pressed={theme === "dark"}
              onClick={toggleTheme}
              className="text-gray-700"
            >
              {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <Link
              to="/activity"
              aria-label={t("Recent activity")}
              className="text-gray-700"
            >
              <Bell size={19} />
            </Link>
            <Link
              aria-label={t("Cart, {n} items").replace(
                "{n}",
                String(cartCount),
              )}
              to="/cart"
              className="relative text-gray-700 hover:text-primary-600 transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-primary-600 text-white text-xs rounded-full flex items-center justify-center">
                  {t(cartCount)}
                </span>
              )}
            </Link>
            <Link
              aria-label={t("Your profile")}
              to="/profile"
              className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition-colors"
            >
              <User className="w-5 h-5" />
              <span className="hidden sm:block text-sm">
                {currentUser?.name === "Guest" ? t("Guest") : currentUser?.name}
              </span>
            </Link>
            <button
              aria-label={t("Navigation menu")}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden text-gray-700 hover:text-primary-600 transition-colors"
            >
              {menuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <nav className="flex flex-col space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${location.pathname === link.href ? "text-primary-600 bg-primary-50" : "text-gray-700 hover:text-primary-600 hover:bg-gray-50"}`}
                >
                  {t(link.name)}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
      {cartError && (
        <div role="alert" className="bg-yellow-50 text-yellow-900 px-4 py-2">
          {t(cartError)}{" "}
          <button onClick={dismissCartError}>{t("Dismiss")}</button>
        </div>
      )}
    </header>
  );
};
export default Header;
