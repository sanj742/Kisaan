import { useTranslation } from "../i18n";
import { useEffect, useState, type FormEvent } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { apiRequest } from "../api";
import { useApp, type Account as User } from "../context/useApp";

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-primary-500";
const buttonClass =
  "rounded-lg bg-primary-600 px-5 py-2 font-semibold text-white hover:bg-primary-700 disabled:opacity-50";

export default function Account() {
  const t = useTranslation();

  const { account, status, setAccount, reloadSession } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const register = pathname === "/register";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    setError("");
    setNotice("");
  }, [pathname]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setError("");
    setNotice("");
    setBusy(true);
    try {
      if (account) {
        const user = await apiRequest<User>("/me", "PATCH", {
          name: form.get("name"),
        });
        setAccount(user);
        setNotice("Profile saved.");
      } else {
        const body = register
          ? {
              name: form.get("name"),
              role: form.get("role"),
              email: form.get("email"),
              password: form.get("password"),
            }
          : { email: form.get("email"), password: form.get("password") };
        const user = await apiRequest<User>(
          register ? "/auth/signup" : "/auth/login",
          "POST",
          body,
        );
        setAccount(user);
        const next = params.get("next");
        navigate(
          next &&
            /^\/(cart|checkout|orders|favorites|activity|inventory|add-product|dashboard)(?:[/?]|$)/.test(
              next,
            )
            ? next
            : "/profile",
          { replace: true },
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save changes.");
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    setBusy(true);
    setError("");
    try {
      await apiRequest("/auth/logout", "POST");
      setAccount(null);
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign out.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-md rounded-lg bg-white p-6 shadow-sm">
        <h1 className="mb-5 text-2xl font-bold text-gray-900">
          {t(
            account
              ? "Your profile"
              : register
                ? "Create an account"
                : "Sign in",
          )}
        </h1>
        {status === "loading" ? (
          <p role="status">{t("Checking your session…")}</p>
        ) : status === "error" ? (
          <div role="alert">
            <p>{t("The account service is unavailable.")}</p>
            <button className={buttonClass} onClick={reloadSession}>
              {t("Try again")}
            </button>
          </div>
        ) : (
          <form
            key={pathname + (account?.id ?? "guest")}
            onSubmit={submit}
            className="space-y-4"
          >
            {account && (
              <p className="text-gray-600">
                {account.email} · {t(account.role)}
                {t(account.isDemo ? " · Demo account" : "")}
              </p>
            )}
            {(register || account) && (
              <label className="block">
                {t("Name")}
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  defaultValue={account?.name}
                  className={inputClass}
                />
              </label>
            )}
            {!account && (
              <>
                <label className="block">
                  {t("Email")}
                  <input
                    name="email"
                    required
                    type="email"
                    autoComplete="email"
                    className={inputClass}
                  />
                </label>
                <label className="block">
                  {t("Password")}
                  <input
                    name="password"
                    required
                    type="password"
                    minLength={register ? 12 : 1}
                    maxLength={128}
                    autoComplete={
                      register ? "new-password" : "current-password"
                    }
                    className={inputClass}
                  />
                  {register && (
                    <small>{t("Use at least 12 characters.")}</small>
                  )}
                </label>
                {register && (
                  <label className="block">
                    {t("Account type")}
                    <select
                      name="role"
                      className={inputClass}
                      defaultValue={
                        params.get("role") === "farmer" ? "farmer" : "consumer"
                      }
                    >
                      <option value="consumer">{t("Consumer")}</option>
                      <option value="farmer">{t("Farmer")}</option>
                    </select>
                  </label>
                )}
              </>
            )}
            {error && (
              <p role="alert" className="text-error-600">
                {t(error)}
              </p>
            )}
            {notice && (
              <p role="status" className="text-primary-700">
                {t(notice)}
              </p>
            )}
            <button className={buttonClass} disabled={busy}>
              {t(
                busy
                  ? "Please wait…"
                  : account
                    ? "Save profile"
                    : register
                      ? "Create account"
                      : "Sign in",
              )}
            </button>
            {account ? (
              <button
                className="ml-4 text-primary-700"
                type="button"
                disabled={busy}
                onClick={logout}
              >
                {t("Sign out")}
              </button>
            ) : (
              <Link
                className="ml-4 text-primary-700"
                to={
                  (register ? "/login" : "/register") +
                  (params.get("next")
                    ? "?next=" + encodeURIComponent(params.get("next")!)
                    : "")
                }
              >
                {t(register ? "Sign in" : "Create account")}
              </Link>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
