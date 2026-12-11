import { useTranslation } from "../i18n";
import { useParams, Link } from "react-router-dom";
import { Shell } from "../components/States";
const pages: Record<string, [string, string]> = {
  guide: [
    "Help Center",
    "Browse the marketplace, open a listing and add it to your cart. Sign in as a consumer to order. Farmers can publish produce from Manage Inventory.",
  ],
  faq: [
    "FAQs",
    "How do I collect an order? Open Orders and use Order messages to agree a collection time with the farmer. Demo listings are for practice only.",
  ],
  terms: [
    "Terms of Service",
    "Operator terms have not been supplied for this preview. Demo orders are for testing only.",
  ],
  privacy: [
    "Privacy Policy",
    "This preview stores account details, orders, uploaded product photos and order messages. Language, theme and the guest cart are saved in your browser. The operator has not supplied a production privacy policy.",
  ],
  contact: [
    "Contact Us",
    "For an existing order, open Order messages to contact the buyer or farmer. Marketplace support contact details have not been configured.",
  ],
  social: [
    "Community channels",
    "The marketplace operator has not linked an official social account.",
  ],
};
export default function Help() {
  const t = useTranslation();
  const { topic } = useParams(),
    [title, description] = pages[topic ?? "guide"] ?? pages.guide;
  return (
    <Shell title={t(title)}>
      <p>{t(description)}</p>
      <Link to="/orders" className="text-primary-600">
        {t("View Orders")}
      </Link>
    </Shell>
  );
}
