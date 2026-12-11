import { useTranslation } from "../i18n";
import { Link } from "react-router-dom";
export default function Unavailable() {
  const t = useTranslation();

  return (
    <section className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-lg rounded-lg bg-white p-6 shadow-sm">
        <h1 className="mb-2 text-2xl font-bold">{t("Page unavailable")}</h1>
        <p className="mb-4 text-gray-600">
          {t("This destination is not available in this version.")}
        </p>
        <Link to="/marketplace" className="font-medium text-primary-700">
          {t("Back to marketplace")}
        </Link>
      </div>
    </section>
  );
}
