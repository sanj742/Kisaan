import { useTranslation } from "../i18n";
import type { Product } from "../types";
import { Calendar, Leaf, MapPin, ShoppingCart, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "../context/useApp";
const ProductCard = ({ product }: { product: Product }) => {
  const t = useTranslation();

  const { addToCart } = useApp();

  return (
    <article className="bg-white relative rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden group">
      <div className="relative">
        <img
          loading="lazy"
          src={product.images[0] || "/produce-placeholder.svg"}
          alt={t(product.name)}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {product.isDemo && (
          <span className="absolute bottom-2 left-2 bg-white text-gray-900 px-2 rounded text-xs">
            {t("Demo listing")}
          </span>
        )}
        {product.isOrganic && (
          <div className="absolute top-2 left-2 bg-success-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
            <Leaf className="w-3 h-3" />
            <span>{t("Organic")}</span>
          </div>
        )}
        <button
          aria-label={t("Add {name} to cart").replace("{name}", product.name)}
          onClick={() => addToCart(product, 1)}
          className="absolute z-10 top-2 right-2 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-primary-600 hover:text-primary-700 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 max-sm:opacity-100"
        >
          <ShoppingCart className="w-4 h-4" />
        </button>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg text-gray-900 line-clamp-2">
            <Link
              to={`/product/${product.id}`}
              className="after:absolute after:inset-0"
            >
              {product.name}
            </Link>
          </h3>
          <span className="text-sm text-gray-500 ml-2">
            {t(product.category)}
          </span>
        </div>
        <div className="flex items-center space-x-2 mb-2">
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-sm font-medium text-gray-700">
              {t(product.rating || "—")}
            </span>
          </div>
          <span className="text-xs text-gray-500">
            ({t(product.reviews)}
            {t(" reviews)")}
          </span>
        </div>
        <div className="flex items-center space-x-1 text-sm text-gray-600 mb-2">
          <MapPin className="w-3 h-3" />
          <span>{product.location}</span>
        </div>
        <div className="flex items-center space-x-1 text-sm text-gray-600 mb-3">
          <Calendar className="w-3 h-3" />
          <span>
            {t("Harvested: ")}
            {product.harvestDate
              ? new Date(product.harvestDate + "T12:00:00").toLocaleDateString(
                  document.documentElement.lang,
                )
              : "—"}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-primary-600">
              ₹{t(product.price)}
            </span>
            <span className="text-sm text-gray-500 ml-1">
              /{t(product.unit)}
            </span>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">
              {t("By ")}
              {product.farmerName}
            </p>
            <p className="text-xs text-gray-500">
              {t(product.quantity)} {t(product.unit)}
              {t(" available")}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
};
export default ProductCard;
