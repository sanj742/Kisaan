import { useTranslation } from "../i18n";
import { useState } from "react";
import {
  AlertCircle,
  Building2,
  Calculator,
  CheckCircle,
  Clock,
  CreditCard,
  ExternalLink,
  IndianRupee,
  Phone,
  TrendingUp,
  Users,
} from "lucide-react";
import { useResource } from "../useResource";
import { FetchState } from "../components/States";
import type { Bank } from "../types";
const Banking = () => {
  const t = useTranslation();

  const [principal, setPrincipal] = useState(1e5);
  const [years, setYears] = useState(5);
  const [rate, setRate] = useState(7.5);
  const [tab, setTab] = useState("loans");
  const monthlyEmi = () => {
    const monthlyRate = rate / 12 / 100;
    const months = years * 12;
    if (!months || principal <= 0 || rate < 0) return 0;
    if (monthlyRate === 0) return principal / months;
    const payment =
      (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
      (Math.pow(1 + monthlyRate, months) - 1);
    return payment;
  };
  const valid =
    principal > 0 &&
    years > 0 &&
    Number.isInteger(years * 12) &&
    rate >= 0 &&
    rate <= 100 &&
    years <= 100;
  const totalPayable = monthlyEmi() * years * 12;
  const totalInterest = totalPayable - principal;
  const services = [
    {
      title: "Kisan Credit Card",
      description: "Easy access to credit for agricultural needs",
      features: [
        "Flexible repayment",
        "Low interest rates",
        "No collateral required",
      ],
      icon: <CreditCard className="w-8 h-8" />,
    },
    {
      title: "Crop Insurance",
      description: "Protect your crops against natural calamities",
      features: [
        "Weather risk coverage",
        "Quick claim settlement",
        "Subsidized premiums",
      ],
      icon: <CheckCircle className="w-8 h-8" />,
    },
    {
      title: "Digital Payments",
      description: "Secure and convenient payment solutions",
      features: ["UPI integration", "Mobile banking", "Digital wallets"],
      icon: <Phone className="w-8 h-8" />,
    },
    {
      title: "Financial Advisory",
      description: "Expert guidance for financial planning",
      features: [
        "Investment advice",
        "Risk assessment",
        "Portfolio management",
      ],
      icon: <TrendingUp className="w-8 h-8" />,
    },
  ];
  const resource = useResource<Bank[]>("/banking"),
    partners = resource.data ?? [],
    loans = partners.filter((bank) => bank.product);
  const serviceLinks = [
    "https://sbi.co.in/web/agri-rural",
    "https://pmfby.gov.in/",
    "https://www.npci.org.in/",
    "https://www.rbi.org.in/",
  ];
  const tabs = [
    {
      id: "loans",
      label: "Loan Products",
      icon: <IndianRupee className="w-4 h-4" />,
    },
    {
      id: "calculator",
      label: "EMI Calculator",
      icon: <Calculator className="w-4 h-4" />,
    },
    {
      id: "services",
      label: "Banking Services",
      icon: <Building2 className="w-4 h-4" />,
    },
    {
      id: "partners",
      label: "Bank Partners",
      icon: <Users className="w-4 h-4" />,
    },
  ];
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {t("Banking Services")}
          </h1>
          <p className="text-gray-600">
            {t(
              "Access comprehensive banking solutions tailored for agricultural needs",
            )}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6 overflow-x-auto">
              {tabs.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`py-4 flex items-center space-x-2 border-b-2 font-medium text-sm ${tab === item.id ? "border-primary-500 text-primary-600" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}
                >
                  {item.icon}
                  <span>{t(item.label)}</span>
                </button>
              ))}
            </nav>
          </div>
          <div className="p-6">
            {tab !== "calculator" && <FetchState {...resource} />}
            {tab === "loans" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {loans.map((loan) => (
                    <div
                      key={loan.name}
                      className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900">
                            {t(loan.product)}
                          </h3>
                          <p className="text-gray-600">{t(loan.name)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary-600">
                            {t("See lender")}
                          </p>
                          <p className="text-sm text-gray-500">
                            {t("Interest Rate")}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600">
                            {t("Loan Amount")}
                          </p>
                          <p className="font-medium">{t("See lender")}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">{t("Tenure")}</p>
                          <p className="font-medium">{t("See lender")}</p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">
                        {t(
                          "Check rates, eligibility and documents with the lender before applying.",
                        )}
                      </p>
                      <a
                        href={loan.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block text-center w-full bg-primary-600 hover:bg-primary-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                      >
                        {t("Apply Now")}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {tab === "calculator" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">
                    {t("Loan EMI Calculator")}
                  </h2>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t("Loan Amount (₹)")}
                      </label>
                      <input
                        type="number"
                        aria-label={t("Loan amount")}
                        value={principal}
                        onChange={(event) =>
                          setPrincipal(Number(event.target.value))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                      <input
                        type="range"
                        min="25000"
                        max="5000000"
                        step="25000"
                        aria-label={t("Loan amount")}
                        value={principal}
                        onChange={(event) =>
                          setPrincipal(Number(event.target.value))
                        }
                        className="w-full mt-2"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t("Interest Rate (% per annum)")}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        aria-label={t("Interest rate")}
                        value={rate}
                        onChange={(event) =>
                          setRate(Number(event.target.value))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                      <input
                        type="range"
                        min="5"
                        max="20"
                        step="0.1"
                        aria-label={t("Interest rate")}
                        value={rate}
                        onChange={(event) =>
                          setRate(Number(event.target.value))
                        }
                        className="w-full mt-2"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t("Loan Tenure (Years)")}
                      </label>
                      <input
                        type="number"
                        aria-label={t("Loan tenure")}
                        value={years}
                        onChange={(event) =>
                          setYears(Number(event.target.value))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                      <input
                        type="range"
                        min="1"
                        max="30"
                        aria-label={t("Loan tenure")}
                        value={years}
                        onChange={(event) =>
                          setYears(Number(event.target.value))
                        }
                        className="w-full mt-2"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">
                    {t("Calculation Results")}
                  </h2>
                  <div className="bg-primary-50 rounded-lg p-6 space-y-4">
                    <div className="text-center">
                      <p className="text-sm text-primary-600 font-medium mb-1">
                        {t("Monthly EMI")}
                      </p>
                      <p className="text-3xl font-bold text-primary-700">
                        ₹
                        {!valid
                          ? "—"
                          : monthlyEmi().toLocaleString(
                              document.documentElement.lang,
                              { maximumFractionDigits: 2 },
                            )}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-primary-200">
                      <div className="text-center">
                        <p className="text-sm text-gray-600 mb-1">
                          {t("Principal Amount")}
                        </p>
                        <p className="text-lg font-semibold text-gray-900">
                          ₹
                          {principal.toLocaleString(
                            document.documentElement.lang,
                            { maximumFractionDigits: 2 },
                          )}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-gray-600 mb-1">
                          {t("Total Interest")}
                        </p>
                        <p className="text-lg font-semibold text-gray-900">
                          ₹
                          {!valid
                            ? "—"
                            : totalInterest.toLocaleString(
                                document.documentElement.lang,
                                { maximumFractionDigits: 2 },
                              )}
                        </p>
                      </div>
                    </div>
                    <div className="text-center pt-4 border-t border-primary-200">
                      <p className="text-sm text-gray-600 mb-1">
                        {t("Total Amount Payable")}
                      </p>
                      <p className="text-xl font-bold text-gray-900">
                        ₹
                        {!valid
                          ? "—"
                          : totalPayable.toLocaleString(
                              document.documentElement.lang,
                              { maximumFractionDigits: 2 },
                            )}
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-start space-x-2">
                      <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-yellow-800">
                          {t("Note")}
                        </p>
                        <p className="text-xs text-yellow-700 mt-1">
                          {t(
                            "This is an approximate calculation. Actual EMI may vary based on bank policies and processing fees.",
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {tab === "services" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {services.map((service, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-6"
                  >
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="text-primary-600">{service.icon}</div>
                      <h3 className="text-xl font-semibold text-gray-900">
                        {t(service.title)}
                      </h3>
                    </div>
                    <p className="text-gray-600 mb-4">
                      {t(service.description)}
                    </p>
                    <ul className="space-y-2">
                      {service.features.map((feature, index) => (
                        <li
                          key={index}
                          className="flex items-center space-x-2 text-sm text-gray-600"
                        >
                          <CheckCircle className="w-4 h-4 text-success-500" />
                          <span>{t(feature)}</span>
                        </li>
                      ))}
                    </ul>
                    <a
                      href={serviceLinks[index]}
                      target="_blank"
                      rel="noreferrer"
                      className="block text-center mt-4 w-full bg-primary-600 hover:bg-primary-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                    >
                      {t("Learn More")}
                    </a>
                  </div>
                ))}
              </div>
            )}
            {tab === "partners" && (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {partners.map((partner, index) => (
                    <div
                      key={index}
                      className="border border-gray-200 rounded-lg p-6 text-center hover:shadow-md transition-shadow"
                    >
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Building2 className="w-8 h-8 text-gray-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {t(partner.name)}
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        {t("Official bank website")}
                      </p>
                      <a
                        href={partner.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block text-center w-full bg-primary-600 hover:bg-primary-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                      >
                        {t("View Products")}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Phone className="w-6 h-6 text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900">
              {t("Need Banking Assistance?")}
            </h2>
          </div>
          <p className="text-gray-600 mb-6">
            {t(
              "Contact your bank directly for current terms, help and branch locations.",
            )}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="https://sbi.co.in/web/customer-care"
              target="_blank"
              rel="noreferrer"
              className="text-center p-4 border border-gray-200 rounded-lg"
            >
              <Phone className="w-8 h-8 text-primary-600 mx-auto mb-2" />
              <p className="font-medium text-gray-900">{t("Call Us")}</p>
              <p className="text-sm text-gray-600">
                {t("Find official contact details")}
              </p>
            </a>
            <a
              href="https://www.hdfcbank.com/personal/need-help"
              target="_blank"
              rel="noreferrer"
              className="text-center p-4 border border-gray-200 rounded-lg"
            >
              <ExternalLink className="w-8 h-8 text-primary-600 mx-auto mb-2" />
              <p className="font-medium text-gray-900">{t("Online Chat")}</p>
              <p className="text-sm text-gray-600">{t("Open bank support")}</p>
            </a>
            <a
              href="https://sbi.co.in/web/home/locator/branch"
              target="_blank"
              rel="noreferrer"
              className="text-center p-4 border border-gray-200 rounded-lg"
            >
              <Clock className="w-8 h-8 text-primary-600 mx-auto mb-2" />
              <p className="font-medium text-gray-900">{t("Visit Branch")}</p>
              <p className="text-sm text-gray-600">
                {t("Find nearest branch")}
              </p>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Banking;
