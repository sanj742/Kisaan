import { useTranslation } from "../i18n";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useApp, type Account } from "../context/useApp";
export const actionClass =
  "inline-flex items-center justify-center rounded-lg bg-primary-600 px-4 py-2 font-medium text-white hover:bg-primary-700 disabled:opacity-50";
export const fieldClass =
  "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2";
export function FetchState({
  loading,
  error,
  reload,
}: {
  loading: boolean;
  error?: string;
  reload: () => void;
}) {
  const t = useTranslation();

  if (loading)
    return (
      <p role="status" className="p-4 text-gray-600">
        {t("Loading…")}
      </p>
    );
  if (error)
    return (
      <div role="alert" className="p-4 text-gray-700">
        {t(error)}{" "}
        <button onClick={reload} className="text-primary-600 underline">
          {t("Try again")}
        </button>
      </div>
    );
  return null;
}
export function Shell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const t = useTranslation();
  return (
    <section className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">{t(title)}</h1>
        <div className="bg-white rounded-lg shadow-sm p-6 space-y-4">
          {children}
        </div>
      </div>
    </section>
  );
}
export function AuthGate({
  roles,
  children,
}: {
  roles: Account["role"][];
  children: ReactNode;
}) {
  const t = useTranslation();
  const { status, account, reloadSession } = useApp();
  if (status === "loading" || status === "error")
    return (
      <FetchState
        loading={status === "loading"}
        error={status === "error" ? "Unable to load your account." : undefined}
        reload={reloadSession}
      />
    );
  if (!account)
    return (
      <Link
        className={actionClass}
        to={
          "/login?next=" +
          encodeURIComponent(location.pathname + location.search)
        }
      >
        {t("Sign in to continue")}
      </Link>
    );
  if (!roles.includes(account.role))
    return <p>{t("This page is unavailable for your account type.")}</p>;
  return <>{children}</>;
}
export function Pager({
  page,
  total,
  setPage,
}: {
  page: number;
  total: number;
  setPage: (n: number) => void;
}) {
  const t = useTranslation();
  if (total <= 12 && page === 1) return null;
  return (
    <nav
      aria-label={t("Pagination")}
      className="flex items-center justify-center gap-4 py-4"
    >
      <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
        {t("Previous")}
      </button>
      <span>
        {t(page)} / {t(Math.max(1, Math.ceil(total / 12)))}
      </span>
      <button disabled={page * 12 >= total} onClick={() => setPage(page + 1)}>
        {t("Next")}
      </button>
    </nav>
  );
}
