import { useApp } from "../context/useApp";
import { useTranslation } from "../i18n";
import {
  ArrowRight,
  Globe,
  Heart,
  Shield,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { useResource } from "../useResource";
import type { Catalog } from "../types";
import { FetchState } from "../components/States";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import WeatherWidget from "../components/WeatherWidget";
const Home = () => {
  const t = useTranslation(),
    { language } = useApp();

  const catalog = useResource<Catalog>("/products?limit=3&sort=newest"),
    featuredProducts = catalog.data?.items ?? [];
  const counts = useResource<{
    farmers: number;
    consumers: number;
    products: number;
    regions: number;
  }>("/market/summary");
  const benefits = [
    {
      icon: <Users className="w-6 h-6" />,
      title: "Direct Connection",
      description:
        "Connect directly with farmers and consumers, eliminating middlemen",
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Fair Pricing",
      description:
        "Transparent pricing that benefits both farmers and consumers",
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Quality Assured",
      description: "See harvest dates, farmer details and buyer reviews",
    },
    {
      icon: <Globe className="w-6 h-6" />,
      title: "Pan-India Network",
      description: "Access to markets and produce across the entire country",
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Real-time Updates",
      description: "Local weather forecasts and prices set by farmers",
    },
    {
      icon: <Heart className="w-6 h-6" />,
      title: "Community Support",
      description: "Supporting rural communities and sustainable agriculture",
    },
  ];
  const statistics = [
    {
      label: "Active Farmers",
      value: counts.data?.farmers ?? "—",
    },
    {
      label: "Consumers",
      value: counts.data?.consumers ?? "—",
    },
    {
      label: "Products Listed",
      value: counts.data?.products ?? "—",
    },
    {
      label: "States Covered",
      value: counts.data?.regions ?? "—",
    },
  ];
  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-fade-in">
              <h1 className="text-4xl md:text-6xl font-bold leading-tight">
                {language === "en" ? (
                  <>
                    {t("Connecting")}
                    <span className="text-accent-400">{t(" Farmers ")}</span>
                    {t("to")}
                    <span className="text-accent-400">{t(" Consumers")}</span>
                  </>
                ) : (
                  t("Connecting Farmers to Consumers")
                )}
              </h1>
              <p className="text-xl text-primary-100 leading-relaxed">
                {t(
                  "Direct marketplace for fresh, quality produce. Empowering farmers with fair prices and providing consumers with fresh, organic products straight from the farm.",
                )}
              </p>
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <Link
                  to="/marketplace"
                  className="bg-accent-500 hover:bg-accent-600 text-white px-8 py-3 rounded-lg font-semibold text-lg transition-colors flex items-center justify-center space-x-2"
                >
                  <span>{t("Explore Marketplace")}</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/dashboard"
                  className="border-2 border-white text-white hover:bg-white hover:text-primary-700 px-8 py-3 rounded-lg font-semibold text-lg transition-colors flex items-center justify-center"
                >
                  {t("View Dashboard")}
                </Link>
              </div>
            </div>
            <div className="relative animate-bounce-gentle">
              <img
                src="/images/farm.webp"
                srcSet="/images/farm-small.webp 480w, /images/farm.webp 800w"
                sizes="(min-width:1024px) 580px, 95vw"
                width={800}
                height={533}
                fetchPriority="high"
                alt={t("Combine harvester working in a field")}
                className="rounded-lg shadow-2xl"
              />
              <div className="absolute -bottom-4 -right-4 bg-white p-4 rounded-lg shadow-lg">
                <div className="text-primary-600 font-bold text-2xl">
                  {t("Direct")}
                </div>
                <div className="text-gray-600 text-sm">
                  {t("Farm to Consumer")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <FetchState {...counts} />
            {statistics.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary-600 mb-2">
                  {t(stat.value)}
                </div>
                <div className="text-gray-600 font-medium">{t(stat.label)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {t("Why Choose Kisaan Mitra?")}
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {t(
                "We're revolutionizing agriculture by creating direct connections and providing comprehensive support to the farming community.",
              )}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
              >
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600 mb-4">
                  {benefit.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {t(benefit.title)}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {t(benefit.description)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                {t("Fresh from Farms")}
              </h2>
              <p className="text-xl text-gray-600">
                {t("Discover the finest produce from farmers across India")}
              </p>
            </div>
            <Link
              to="/marketplace"
              className="text-primary-600 hover:text-primary-700 font-semibold flex items-center space-x-1"
            >
              <span>{t("View All")}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FetchState {...catalog} />
            {catalog.data && !featuredProducts.length && (
              <p>{t("No listings yet.")}</p>
            )}
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                {t("Comprehensive Support")}
              </h2>
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow-md">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {t("Weather Updates")}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {t(
                      "Get real-time weather forecasts, crop-specific alerts, and seasonal recommendations.",
                    )}
                  </p>
                  <Link
                    to="/weather"
                    className="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-1"
                  >
                    <span>{t("View Weather")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {t("Government Schemes")}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {t(
                      "Access information about latest policies, subsidies, and financial support programs.",
                    )}
                  </p>
                  <Link
                    to="/schemes"
                    className="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-1"
                  >
                    <span>{t("Explore Schemes")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {t("Banking Services")}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {t(
                      "Compare loans, get financial advice, and access banking services tailored for agriculture.",
                    )}
                  </p>
                  <Link
                    to="/banking"
                    className="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-1"
                  >
                    <span>{t("Banking Services")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
            <div>
              <WeatherWidget />
            </div>
          </div>
        </div>
      </section>
      <section className="py-20 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            {t("Ready to Transform Agriculture?")}
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            {t(
              "Join farmers and consumers connecting directly on our platform. Start your journey towards sustainable and profitable farming today.",
            )}
          </p>
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link
              to="/register?role=farmer"
              className="bg-accent-500 hover:bg-accent-600 text-white px-8 py-3 rounded-lg font-semibold text-lg transition-colors"
            >
              {t("Join as Farmer")}
            </Link>
            <Link
              to="/register?role=consumer"
              className="border-2 border-white text-white hover:bg-white hover:text-primary-600 px-8 py-3 rounded-lg font-semibold text-lg transition-colors"
            >
              {t("Join as Consumer")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
export default Home;
