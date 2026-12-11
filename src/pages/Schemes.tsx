import { useTranslation } from "../i18n";
import { useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  Clock,
  ExternalLink,
  FileText,
  Filter,
  Search,
  TrendingUp,
  Users,
} from "lucide-react";
import { useResource } from "../useResource";
import { FetchState } from "../components/States";
import type { Scheme } from "../types";
const Schemes = () => {
  const t = useTranslation();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const categories = [
    "All",
    "Financial Support",
    "Credit Facility",
    "Insurance",
    "Subsidies",
    "Technology",
  ];
  const resource = useResource<Scheme[]>("/schemes");
  const [documentOnly, setDocumentOnly] = useState(false);
  const visibleSchemes = (resource.data ?? []).filter((item) => {
    const matchesQuery =
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase());
    const matchesCategory =
      !category || category === "All" || item.category === category;
    return (
      matchesQuery &&
      matchesCategory &&
      (!documentOnly || item.documents.includes("Aadhaar"))
    );
  });
  const metrics = [
    {
      label: "Schemes in directory",
      value: resource.data?.length ?? "—",
      icon: <FileText className="w-6 h-6" />,
      color: "blue",
    },
    {
      label: "Beneficiaries",
      value: "—",
      icon: <Users className="w-6 h-6" />,
      color: "green",
    },
    {
      label: "Total Funding",
      value: "—",
      icon: <TrendingUp className="w-6 h-6" />,
      color: "purple",
    },
    {
      label: "Success Rate",
      value: "—",
      icon: <CheckCircle className="w-6 h-6" />,
      color: "emerald",
    },
  ];
  const steps = [
    {
      step: 1,
      title: "Check Eligibility",
      description: "Review scheme requirements",
    },
    {
      step: 2,
      title: "Gather Documents",
      description: "Collect required certificates",
    },
    {
      step: 3,
      title: "Submit Application",
      description: "Apply online or offline",
    },
    {
      step: 4,
      title: "Track Status",
      description: "Monitor application progress",
    },
  ];
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {t("Government Schemes")}
          </h1>
          <p className="text-gray-600">
            {t(
              "Access information about latest agricultural policies, subsidies, and financial support programs",
            )}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {metrics.map((metric, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`text-${metric.color}-600`}>{metric.icon}</div>
                <span className="text-2xl font-bold text-gray-900">
                  {t(metric.value)}
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-600">
                {t(metric.label)}
              </h3>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder={t("Search schemes by name or description...")}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div className="flex space-x-4">
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {categories.map((option) => (
                  <option key={option} value={option === "All" ? "" : option}>
                    {t(option)}
                  </option>
                ))}
              </select>
              <button
                onClick={() => setFiltersOpen(!filtersOpen)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2"
              >
                <Filter className="w-4 h-4" />
                <span>{t("More Filters")}</span>
              </button>
            </div>
          </div>
        </div>
        {filtersOpen && (
          <label className="block mb-4">
            <input
              type="checkbox"
              checked={documentOnly}
              onChange={(e) => setDocumentOnly(e.target.checked)}
            />
            {t(" Lists Aadhaar as a document")}
          </label>
        )}
        <FetchState {...resource} />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="space-y-6">
              {resource.data &&
                (visibleSchemes.length > 0 ? (
                  visibleSchemes.map((scheme) => (
                    <div
                      key={scheme.id}
                      className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            {t(scheme.title)}
                          </h3>
                          <p className="text-gray-600 mb-3">
                            {t(scheme.description)}
                          </p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span className="bg-primary-100 text-primary-800 px-2 py-1 rounded-full">
                              {t(scheme.category)}
                            </span>
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-4 h-4" />
                              <span>
                                {t("Deadline: ")}
                                {t(scheme.deadline)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <a
                          href={scheme.applicationLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-1 transition-colors"
                        >
                          <span>{t("Apply Now")}</span>
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">
                            {t("Eligibility")}
                          </h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {scheme.eligibility
                              .slice(0, 2)
                              .map((criterion, index) => (
                                <li
                                  key={index}
                                  className="flex items-start space-x-1"
                                >
                                  <CheckCircle className="w-3 h-3 text-success-500 mt-0.5 flex-shrink-0" />
                                  <span>{t(criterion)}</span>
                                </li>
                              ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">
                            {t("Benefits")}
                          </h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {scheme.benefits
                              .slice(0, 2)
                              .map((benefit, index) => (
                                <li
                                  key={index}
                                  className="flex items-start space-x-1"
                                >
                                  <TrendingUp className="w-3 h-3 text-success-500 mt-0.5 flex-shrink-0" />
                                  <span>{t(benefit)}</span>
                                </li>
                              ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">
                            {t("Required Documents")}
                          </h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {scheme.documents
                              .slice(0, 2)
                              .map((document, index) => (
                                <li
                                  key={index}
                                  className="flex items-start space-x-1"
                                >
                                  <FileText className="w-3 h-3 text-primary-500 mt-0.5 flex-shrink-0" />
                                  <span>{t(document)}</span>
                                </li>
                              ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {t("No schemes found")}
                    </h3>
                    <p className="text-gray-600">
                      {t("Try adjusting your search criteria")}
                    </p>
                  </div>
                ))}
            </div>
          </div>
          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                {t("Application Process")}
              </h2>
              <div className="space-y-4">
                {steps.map((step, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                      {t(step.step)}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">
                        {t(step.title)}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {t(step.description)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                {t("Important Notices")}
              </h2>
              <div className="space-y-3">
                <div className="p-3 bg-yellow-50 border-l-4 border-yellow-400">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-yellow-800">
                        {t("Application dates")}
                      </p>
                      <p className="text-xs text-yellow-700 mt-1">
                        {t(
                          "Check the official portal for current dates and eligibility.",
                        )}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-blue-50 border-l-4 border-blue-400">
                  <div className="flex items-start space-x-2">
                    <Clock className="w-4 h-4 text-blue-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-blue-800">
                        {t("Scheme updates")}
                      </p>
                      <p className="text-xs text-blue-700 mt-1">
                        {t("See myScheme for government scheme announcements.")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                {t("Need Help?")}
              </h2>
              <div className="space-y-3">
                <a
                  href="https://pmkisan.gov.in/"
                  className="block p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <p className="font-medium text-gray-900">{t("Helpline")}</p>
                  <p className="text-sm text-gray-600">
                    {t("PM-KISAN official portal")}
                  </p>
                </a>
                <a
                  href="https://www.myscheme.gov.in/"
                  className="block p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <p className="font-medium text-gray-900">
                    {t("Scheme directory")}
                  </p>
                  <p className="text-sm text-gray-600">{t("myScheme")}</p>
                </a>
                <div className="p-3 border border-gray-200 rounded-lg">
                  <p className="font-medium text-gray-900">
                    {t("Service hours")}
                  </p>
                  <p className="text-sm text-gray-600">
                    {t("Check with the issuing office.")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Schemes;
