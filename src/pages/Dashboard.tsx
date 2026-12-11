import { useTranslation } from "../i18n";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import { useResource } from "../useResource";
import { FetchState } from "../components/States";
import type { Report } from "../types";
import { Link } from "react-router-dom";
import { useApp } from "../context/useApp";
import WeatherWidget from "../components/WeatherWidget";
const AccountDashboard = () => {
  const t = useTranslation();

  const { currentUser, account } = useApp();
  const isFarmer = currentUser?.role === "farmer";
  const resource = useResource<Report>(account ? "/dashboard" : null),
    report = resource.data;
  const metrics = isFarmer
    ? [
        { label: "Products Listed", value: report?.listed, icon: <Package /> },
        {
          label: "Order value",
          value: report ? "₹" + report.totalPaise / 100 : undefined,
          icon: <TrendingUp />,
        },
        {
          label: "Active Orders",
          value: report?.active,
          icon: <ShoppingCart />,
        },
        { label: "Customer Reviews", value: report?.reviews, icon: <Users /> },
      ]
    : [
        {
          label: "Orders Placed",
          value: report?.orders,
          icon: <ShoppingCart />,
        },
        {
          label: "Order value",
          value: report ? "₹" + report.totalPaise / 100 : undefined,
          icon: <TrendingUp />,
        },
        {
          label: "Favorite Farmers",
          value: report?.favorites,
          icon: <Users />,
        },
        {
          label: "Collected orders",
          value: report ? report.orders - report.active : undefined,
          icon: <Package />,
        },
      ];
  const recentActivity = (report?.recent ?? []).map((o) => ({
    id: o.id,
    title: o.fulfilledAt ? "Collected" : "Placed",
    description: o.items.map((i) => i.productName).join(", "),
    time: new Date(o.fulfilledAt ?? o.createdAt).toLocaleString(
      document.documentElement.lang,
    ),
    status: o.fulfilledAt ? "completed" : "new",
  }));
  const tasks = (report?.recent ?? [])
    .filter((o) => !o.fulfilledAt)
    .map((o) => ({
      id: o.id,
      task: isFarmer ? "Arrange collection" : "Contact farmer for collection",
      due: o.items[0]?.productName,
      priority: "medium",
    }));
  const quickActions = isFarmer
    ? [
        {
          title: "Add New Product",
          href: "/add-product",
          icon: <Package className="w-5 h-5" />,
        },
        {
          title: "Manage Inventory",
          href: "/inventory",
          icon: <TrendingUp className="w-5 h-5" />,
        },
        {
          title: "View Orders",
          href: "/orders",
          icon: <ShoppingCart className="w-5 h-5" />,
        },
        {
          title: "Weather Forecast",
          href: "/weather",
          icon: <Calendar className="w-5 h-5" />,
        },
      ]
    : [
        {
          title: "Browse Products",
          href: "/marketplace",
          icon: <Package className="w-5 h-5" />,
        },
        {
          title: "Track Orders",
          href: "/orders",
          icon: <ShoppingCart className="w-5 h-5" />,
        },
        {
          title: "Saved Farmers",
          href: "/favorites",
          icon: <Users className="w-5 h-5" />,
        },
        {
          title: "Weather Updates",
          href: "/weather",
          icon: <Calendar className="w-5 h-5" />,
        },
      ];
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {t("Welcome back, ")}
            {account ? currentUser.name : t("Guest")}!
          </h1>
          <p className="text-gray-600 mt-2">
            {t(
              isFarmer
                ? "Here's what's happening with your farm business today."
                : "Track your orders and discover fresh produce from local farmers.",
            )}
          </p>
        </div>
        {!account && (
          <Link
            className="inline-block text-primary-600 underline mb-4"
            to="/login?next=/dashboard"
          >
            {t("Sign in to continue")}
          </Link>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {metrics.map((metric, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="text-primary-600">{metric.icon}</div>
                <span className="text-2xl font-bold text-gray-900">
                  {t(metric.value ?? "—")}
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-600 mb-1">
                {t(metric.label)}
              </h3>
              <p className="text-xs text-gray-500">
                {t(
                  metric.label === "Order value"
                    ? "Excludes practice orders"
                    : "",
                )}
              </p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                {t("Quick Actions")}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {quickActions.map((action, index) => (
                  <Link
                    key={index}
                    to={action.href}
                    className="flex flex-col items-center p-4 text-center rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
                  >
                    <div className="text-primary-600 mb-2">{action.icon}</div>
                    <span className="text-sm font-medium text-gray-700">
                      {t(action.title)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  {t("Recent Activity")}
                </h2>
                <Link
                  to="/activity"
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center space-x-1"
                >
                  <span>{t("View All")}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="space-y-4">
                <FetchState {...resource} />
                {report && !recentActivity.length && (
                  <p>{t("No activity yet.")}</p>
                )}
                {recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50"
                  >
                    <div
                      className={`w-2 h-2 rounded-full mt-2 ${activity.status === "new" ? "bg-blue-500" : activity.status === "completed" ? "bg-success-500" : "bg-yellow-500"}`}
                    />
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-900">
                        {t(activity.title)}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {t(activity.description)}
                      </p>
                      <div className="flex items-center space-x-1 mt-1 text-xs text-gray-500">
                        <Clock className="w-3 h-3" />
                        <span>{t(activity.time)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                {t(isFarmer ? "Top Performing Products" : "Recent Orders")}
              </h2>
              <div className="space-y-4">
                {report && !report.products.length && (
                  <p>{t("No order history yet.")}</p>
                )}
                {(report?.products ?? []).map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50"
                  >
                    <img
                      src={product.images[0] || "/produce-placeholder.svg"}
                      alt={t(product.name)}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-900">
                        {product.name}
                      </h3>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <MapPin className="w-3 h-3" />
                        <span>{product.location}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        ₹{t(product.price)}/{t(product.unit)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {t(product.quantity)}
                        {t(" available")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-8">
            <WeatherWidget />
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                {t("Upcoming Tasks")}
              </h2>
              <div className="space-y-3">
                {report && !tasks.length && (
                  <p>{t("No pending collection tasks.")}</p>
                )}
                {tasks.map((task) => (
                  <div key={task.id} className="flex items-start space-x-3">
                    <div
                      className={`w-2 h-2 rounded-full mt-2 ${task.priority === "high" ? "bg-error-500" : task.priority === "medium" ? "bg-warning-500" : "bg-success-500"}`}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {t(task.task)}
                      </p>
                      <p className="text-xs text-gray-500">{t(task.due)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                {t("Alerts & Notifications")}
              </h2>
              <div className="space-y-3">
                <Link
                  className="text-primary-600 inline-flex items-center gap-2"
                  to="/activity"
                >
                  <AlertCircle size={16} />
                  {t("View order activity")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default function Dashboard() {
  const { account } = useApp();
  if (account?.role === "admin") return <AdminSummary />;
  return (
    <div className="min-h-screen bg-gray-50">
      <AccountDashboard />
    </div>
  );
}
function AdminSummary() {
  const t = useTranslation();
  const data = useResource<{ accountsByRole: Record<string, number> }>(
    "/admin/summary",
  );
  return (
    <div className="max-w-5xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-4">{t("Account overview")}</h1>
      <FetchState {...data} />
      {Object.entries(data.data?.accountsByRole ?? {}).map(([role, n]) => (
        <p key={role}>
          {t(role)} · {t(n)}
        </p>
      ))}
    </div>
  );
}
