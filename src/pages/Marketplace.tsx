import { useTranslation } from "../i18n";
import { useEffect, useState } from "react";
import { Filter, Grid3x3, List, Plus, Search } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useResource } from "../useResource";
import type { Catalog } from "../types";
import { useApp } from "../context/useApp";
import { actionClass, FetchState, Pager } from "../components/States";
import ProductCard from "../components/ProductCard";
const Marketplace = () => {
  const t = useTranslation();
  const { account, status } = useApp();

  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 180);
    return () => clearTimeout(timer);
  }, [query]);
  const [category, setCategory] = useState("");
  const [region, setRegion] = useState("");
  const [priceRange, setPriceRange] = useState<[number, number | string]>([
    0,
    "",
  ]);
  const [organicOnly, setOrganicOnly] = useState(false);
  const [sort, setSort] = useState("name");
  const [layout, setLayout] = useState("grid");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [params] = useSearchParams();
  const [page, setPage] = useState(1);
  const filters = new URLSearchParams({
    q: search,
    category,
    region,
    min: String(Math.max(0, priceRange[0])),

    organic: String(organicOnly),
    sort,
    page: String(page),
  });
  if (priceRange[1] !== "")
    filters.set("max", String(Math.max(0, Number(priceRange[1]))));
  if (params.get("farmer")) filters.set("farmerId", params.get("farmer")!);
  const resource = useResource<Catalog>("/products?" + filters);
  const categories = [
    "All",
    ...(resource.data?.categories ?? [
      "Grains",
      "Vegetables",
      "Fruits",
      "Pulses",
      "Spices",
      "Other",
    ]),
  ];
  const regions = [
    "All",
    ...new Set([
      "Punjab",
      "Maharashtra",
      "Uttar Pradesh",
      "Karnataka",
      "Tamil Nadu",
      ...(region ? [region] : []),
      ...(resource.data?.regions ?? []),
    ]),
  ];
  const visibleProducts = resource.data?.items ?? [];
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {t("Marketplace")}
            </h1>
            <p className="text-gray-600">
              {t("Discover fresh produce from farmers across India")}
            </p>
          </div>
          {(status === "guest" || account?.role === "farmer") && (
            <Link to="/add-product" className={actionClass + " gap-2"}>
              <Plus aria-hidden="true" size={18} />
              {t("Add New Product")}
            </Link>
          )}
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder={t("Search for products...")}
                value={query}
                onChange={(event) => {
                  setPage(1);
                  setQuery(event.target.value);
                }}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                aria-label={t("Category")}
                value={category}
                onChange={(event) => {
                  setPage(1);
                  setCategory(event.target.value);
                }}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {categories.map((option) => (
                  <option key={option} value={option === "All" ? "" : option}>
                    {t(option)}
                  </option>
                ))}
              </select>
              <select
                aria-label={t("Region")}
                value={region}
                onChange={(event) => {
                  setPage(1);
                  setRegion(event.target.value);
                }}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {regions.map((option) => (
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
          {filtersOpen && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t("Price Range")}
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      placeholder={t("Min")}
                      value={priceRange[0]}
                      onChange={(event) => {
                        setPage(1);
                        setPriceRange([
                          Number(event.target.value),
                          priceRange[1],
                        ]);
                      }}
                      className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                    />
                    <span>-</span>
                    <input
                      type="number"
                      placeholder={t("Max")}
                      value={priceRange[1]}
                      onChange={(event) => {
                        setPage(1);
                        setPriceRange([priceRange[0], event.target.value]);
                      }}
                      className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={organicOnly}
                      onChange={(event) => {
                        setPage(1);
                        setOrganicOnly(event.target.checked);
                      }}
                      className="rounded text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      {t("Organic Only")}
                    </span>
                  </label>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t("Sort By")}
                  </label>
                  <select
                    aria-label={t("Sort by")}
                    value={sort}
                    onChange={(event) => {
                      setPage(1);
                      setSort(event.target.value);
                    }}
                    className="w-full px-3 py-1 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="name">{t("Name")}</option>
                    <option value="price-low">{t("Price: Low to High")}</option>
                    <option value="price-high">
                      {t("Price: High to Low")}
                    </option>
                    <option value="rating">{t("Rating")}</option>
                    <option value="newest">{t("Newest First")}</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-600">
            {t("Showing ")}
            {t(visibleProducts.length)}
            {t(" of ")}
            {t(resource.data?.total ?? 0)}
            {t(" products")}
          </p>
          <div className="flex items-center space-x-2">
            <button
              aria-label={t("Grid view")}
              onClick={() => setLayout("grid")}
              className={`p-2 rounded ${layout === "grid" ? "bg-primary-100 text-primary-600" : "text-gray-400 hover:text-gray-600"}`}
            >
              <Grid3x3 className="w-5 h-5" />
            </button>
            <button
              aria-label={t("List view")}
              onClick={() => setLayout("list")}
              className={`p-2 rounded ${layout === "list" ? "bg-primary-100 text-primary-600" : "text-gray-400 hover:text-gray-600"}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
        <FetchState {...resource} />
        {resource.data &&
          (visibleProducts.length > 0 ? (
            <div
              className={`grid gap-6 ${layout === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"}`}
            >
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <Search className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {t("No products found")}
              </h3>
              <p className="text-gray-600">
                {t("Try adjusting your search criteria or filters")}
              </p>
            </div>
          ))}
        <Pager
          page={page}
          total={resource.data?.total ?? 0}
          setPage={setPage}
        />
      </div>
    </div>
  );
};
export default Marketplace;
