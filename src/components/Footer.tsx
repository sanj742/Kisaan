import { useTranslation } from "../i18n";
import {
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Twitter,
} from "lucide-react";
import { Link } from "react-router-dom";
const Footer = () => {
  const t = useTranslation();
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">{t("KM")}</span>
              </div>
              <span className="font-bold text-xl">{t("Kisaan Mitra")}</span>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">
              {t(
                "Connecting farmers directly with consumers, enabling fair prices and fresh produce for everyone.",
              )}
            </p>
            <div className="flex space-x-4">
              <a
                href="/help/social"
                aria-label={t("Facebook")}
                className="text-gray-400 hover:text-primary-400 transition-colors"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="/help/social"
                aria-label={t("Twitter")}
                className="text-gray-400 hover:text-primary-400 transition-colors"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="/help/social"
                aria-label={t("Instagram")}
                className="text-gray-400 hover:text-primary-400 transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">{t("Quick Links")}</h3>
            <div className="space-y-2">
              <Link
                to="/marketplace"
                className="block text-gray-300 hover:text-primary-400 transition-colors text-sm"
              >
                {t("Marketplace")}
              </Link>
              <Link
                to="/dashboard"
                className="block text-gray-300 hover:text-primary-400 transition-colors text-sm"
              >
                {t("Dashboard")}
              </Link>
              <Link
                to="/weather"
                className="block text-gray-300 hover:text-primary-400 transition-colors text-sm"
              >
                {t("Weather Updates")}
              </Link>
              <Link
                to="/schemes"
                className="block text-gray-300 hover:text-primary-400 transition-colors text-sm"
              >
                {t("Government Schemes")}
              </Link>
              <Link
                to="/banking"
                className="block text-gray-300 hover:text-primary-400 transition-colors text-sm"
              >
                {t("Banking Services")}
              </Link>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">{t("Support")}</h3>
            <div className="space-y-2">
              <a
                href="/help/guide"
                className="block text-gray-300 hover:text-primary-400 transition-colors text-sm"
              >
                {t("Help Center")}
              </a>
              <a
                href="/help/faq"
                className="block text-gray-300 hover:text-primary-400 transition-colors text-sm"
              >
                {t("FAQs")}
              </a>
              <a
                href="/help/terms"
                className="block text-gray-300 hover:text-primary-400 transition-colors text-sm"
              >
                {t("Terms of Service")}
              </a>
              <a
                href="/help/privacy"
                className="block text-gray-300 hover:text-primary-400 transition-colors text-sm"
              >
                {t("Privacy Policy")}
              </a>
              <a
                href="/help/contact"
                className="block text-gray-300 hover:text-primary-400 transition-colors text-sm"
              >
                {t("Contact Us")}
              </a>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">{t("Contact Us")}</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-primary-400" />
                <Link className="text-gray-300 text-sm" to="/orders">
                  {t("Order messages - 7352239445")}
                </Link>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-primary-400" />
                <Link to="sanjcgc123@gmail.com" className="text-gray-300 text-sm">
                  {t("Marketplace help center")}
                </Link>
              </div>
              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-primary-400 mt-0.5" />
                <span className="text-gray-300 text-sm">{t("India")}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-400 text-sm">
              {t("© 2027 Kisaan Mitra. All rights reserved.")}
            </p>
            <p className="text-gray-400 text-sm">
              {t("Made with ❤️ for Indian Farmers")}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
