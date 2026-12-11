import { useTranslation } from "../i18n";
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api";
import { useApp } from "../context/useApp";
import {
  AuthGate,
  FetchState,
  Pager,
  Shell,
  actionClass,
  fieldClass,
} from "../components/States";
import { useResource } from "../useResource";
import type { Product, Order, Page, Review, Favorite } from "../types";
function money(paise: number) {
  return new Intl.NumberFormat(document.documentElement.lang + "-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(paise / 100);
}
function failure(e: unknown) {
  return e instanceof Error ? e.message : "Unable to save changes.";
}
export function ProductDetail() {
  const t = useTranslation();

  const { id } = useParams(),
    { account, addToCart } = useApp(),
    p = useResource<Product>("/products/" + id);
  const [page, setPage] = useState(1),
    reviews = useResource<Page<Review>>(
      "/products/" + id + "/reviews?page=" + page,
    );
  const favorites = useResource<Favorite[]>(
    account?.role === "consumer" ? "/favorites" : null,
  );
  const [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const row = p.data,
    saved = favorites.data?.some((f) => f.farmer.userId === row?.farmerId);
  async function saveFarmer() {
    if (!row) return;
    setBusy(true);
    try {
      await apiRequest("/favorites/" + row.farmerId, "PUT", { saved: !saved });
      favorites.reload();
      setNotice("");
    } catch (e) {
      setNotice(failure(e));
    } finally {
      setBusy(false);
    }
  }
  async function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      await apiRequest("/products/" + id + "/review", "PUT", {
        stars: Number(form.get("stars")),
        body: form.get("review"),
      });
      setNotice("Review saved.");
      reviews.reload();
      p.reload();
    } catch (e) {
      setNotice(failure(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Shell title={t(row?.name ?? "Product details")}>
      <FetchState {...p} />
      {row && (
        <>
          <div className="grid md:grid-cols-2 gap-6">
            <img
              className="w-full h-64 object-cover rounded-lg"
              src={row.images[0] || "/produce-placeholder.svg"}
              alt={t(row.name)}
            />
            <div className="space-y-3">
              <p className="text-primary-600">
                {t(row.category)} · {row.location}
              </p>
              {row.isDemo && (
                <p className="text-sm text-gray-600">
                  {t("Demo listing · For practice orders only.")}
                </p>
              )}
              <p>{row.description}</p>
              <p className="text-2xl font-bold text-primary-600">
                {t(money(row.price * 100))} / {t(row.unit)}
              </p>
              <p>
                {t(row.quantity)} {t(row.unit)}
                {t(" available")}
              </p>
              <button
                disabled={row.quantity < 1}
                className={actionClass}
                onClick={() => addToCart(row, 1)}
              >
                {t("Add to cart")}
              </button>{" "}
              <Link to="/cart" className="text-primary-600">
                {t("View cart")}
              </Link>
              <p>{row.farmerName}</p>
              {account?.role === "consumer" && (
                <>
                  <FetchState {...favorites} />
                  <button
                    disabled={busy || !favorites.data}
                    className="text-primary-600 underline"
                    onClick={saveFarmer}
                  >
                    {t(saved ? "Unsave farmer" : "Save farmer")}
                  </button>
                </>
              )}
            </div>
          </div>
          <h2 className="text-xl font-semibold">{t("Customer Reviews")}</h2>
          <FetchState {...reviews} />
          {reviews.data?.total === 0 && <p>{t("No reviews yet.")}</p>}
          {reviews.data?.items.map((item, i) => (
            <article key={i} className="border-b py-2">
              <strong>{item.user.name}</strong> · {t(item.stars)}/5
              <p>{item.body}</p>
            </article>
          ))}
          <Pager
            page={page}
            setPage={setPage}
            total={reviews.data?.total ?? 0}
          />
          {account?.role === "consumer" && (
            <form onSubmit={review} className="space-y-3">
              <p className="text-sm text-gray-600">
                {t("After collection, share your experience of this product.")}
              </p>
              <label className="block">
                {t("Rating")}
                <select className={fieldClass} name="stars">
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n}>{t(n)}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                {t("Your review")}
                <textarea
                  name="review"
                  className={fieldClass}
                  maxLength={1000}
                  required
                />
              </label>
              <button className={actionClass} disabled={busy}>
                {t("Save review")}
              </button>
            </form>
          )}
        </>
      )}
      {notice && <p role="status">{t(notice)}</p>}
    </Shell>
  );
}
export function Cart() {
  const t = useTranslation();

  const {
    cart,
    account,
    cartReady,
    cartError,
    reloadCart,
    updateCartQuantity,
    removeFromCart,
  } = useApp();
  const { pathname } = useLocation(),
    checkout = pathname === "/checkout",
    navigate = useNavigate();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const total = cart.reduce(
    (sum, i) => sum + Math.round(i.product.price * 100) * i.quantity,
    0,
  );
  async function place() {
    if (busy || !account) return;
    setBusy(true);
    setError("");
    try {
      const storage = "kisaan.checkout." + account.id;
      const key = sessionStorage.getItem(storage) ?? crypto.randomUUID();
      sessionStorage.setItem(storage, key);
      await apiRequest<Order[]>("/orders", "POST", {
        key,
        items: cart.map((i) => ({
          id: i.product.id,
          pricePaise: Math.round(i.product.price * 100),
          quantity: i.quantity,
        })),
      });
      sessionStorage.removeItem(storage);
      reloadCart();
      navigate("/orders");
    } catch (e) {
      setError(failure(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Shell title={t(checkout ? "Checkout" : "Shopping cart")}>
      {!cartReady ? (
        <FetchState
          loading={!cartError}
          error={cartError}
          reload={reloadCart}
        />
      ) : cart.length === 0 ? (
        <>
          <p>{t("Your cart is empty.")}</p>
          <Link className={actionClass} to="/marketplace">
            {t("Explore Marketplace")}
          </Link>
        </>
      ) : (
        <>
          {cart.map(({ product, quantity }) => (
            <article
              key={product.id}
              className="flex flex-wrap items-center justify-between border-b gap-3 py-3"
            >
              <div>
                <Link to={"/product/" + product.id} className="font-semibold">
                  {product.name}
                </Link>
                {product.isDemo && (
                  <p className="text-sm text-gray-600">{t("Demo listing")}</p>
                )}
                <p>
                  {t(money(product.price * 100))} / {t(product.unit)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {!checkout && (
                  <button
                    aria-label={t("Decrease quantity")}
                    onClick={() => updateCartQuantity(product.id, quantity - 1)}
                  >
                    −
                  </button>
                )}
                {t(quantity)} {t(product.unit)}
                {!checkout && (
                  <>
                    <button
                      aria-label={t("Increase quantity")}
                      onClick={() =>
                        updateCartQuantity(product.id, quantity + 1)
                      }
                    >
                      +
                    </button>
                    <button
                      className="text-primary-600"
                      onClick={() => removeFromCart(product.id)}
                    >
                      {t("Remove")}
                    </button>
                  </>
                )}
              </div>
              <strong>{t(money(product.price * 100 * quantity))}</strong>
            </article>
          ))}
          <p className="text-xl font-semibold">
            {t("Total · ")}
            {t(money(total))}
          </p>
          {checkout ? (
            <AuthGate roles={["consumer"]}>
              <p>
                {t(
                  "Pay the farmer at collection. Each farm receives a separate order.",
                )}
              </p>
              {cart.some((i) => i.product.isDemo) && (
                <p className="rounded bg-yellow-50 text-yellow-900 p-3">
                  {t(
                    "Demo listings create practice orders. They cannot be collected or paid for.",
                  )}
                </p>
              )}
              <button className={actionClass} disabled={busy} onClick={place}>
                {t("Place order")}
              </button>
            </AuthGate>
          ) : (
            <Link className={actionClass} to="/checkout">
              {t("Checkout")}
            </Link>
          )}
        </>
      )}
      {error && <p role="alert">{t(error)}</p>}
    </Shell>
  );
}
function OrderList() {
  const t = useTranslation();
  const { account } = useApp(),
    [page, setPage] = useState(1),
    orders = useResource<Page<Order>>("/orders?page=" + page),
    [error, setError] = useState(""),
    [pending, setPending] = useState("");
  async function fulfil(id: string) {
    setPending(id);
    try {
      await apiRequest("/orders/" + id + "/fulfil", "POST");
      orders.reload();
    } catch (e) {
      setError(failure(e));
    } finally {
      setPending("");
    }
  }
  return (
    <>
      <FetchState {...orders} />
      {orders.data?.total === 0 && <p>{t("No orders yet.")}</p>}
      {orders.data?.items.map((order) => (
        <article
          className="border border-gray-200 rounded-lg p-4 space-y-2"
          key={order.id}
        >
          <div className="flex justify-between gap-2">
            <strong>
              {account?.role === "farmer"
                ? order.buyer.name
                : order.farmer.displayName}
            </strong>
            <strong>{t(money(order.totalPaise))}</strong>
          </div>
          <p className="text-sm text-gray-600">
            {new Date(order.createdAt).toLocaleString(
              document.documentElement.lang,
            )}{" "}
            · {t(order.fulfilledAt ? "Collected" : "Placed")}{" "}
            {t(order.isDemo && " · Practice order")}
          </p>
          {order.items.map((i) => (
            <p key={i.id}>
              {t(i.quantity)} {t(i.unit)} · {i.productName}
            </p>
          ))}
          <p className="text-xs text-gray-500">{t(order.id)}</p>
          {account?.role === "farmer" && !order.fulfilledAt && (
            <button
              className={actionClass}
              disabled={!!pending}
              onClick={() => fulfil(order.id)}
            >
              {t("Mark collected")}
            </button>
          )}
          <OrderConversation orderId={order.id} />
        </article>
      ))}
      <Pager page={page} setPage={setPage} total={orders.data?.total ?? 0} />
      {error && <p role="alert">{t(error)}</p>}
    </>
  );
}
function OrderConversation({ orderId }: { orderId: string }) {
  const t = useTranslation();

  const [open, setOpen] = useState(false),
    [page, setPage] = useState(1),
    path = "/orders/" + orderId + "/messages",
    messages = useResource<
      Page<{
        id: string;
        body: string;
        sender: { name: string };
        createdAt: string;
      }>
    >(open ? path + "?page=" + page : null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    try {
      await apiRequest(path, "POST", { body: new FormData(form).get("body") });
      form.reset();
      setError("");
      setPage(1);
      messages.reload();
    } catch (err) {
      setError(failure(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="text-primary-600 underline"
      >
        {t("Order messages")}
      </button>
      {open && (
        <div className="mt-2 space-y-2">
          <p>{t("Arrange collection with the other party here.")}</p>
          <FetchState {...messages} />
          {messages.data?.total === 0 && <p>{t("No messages yet.")}</p>}
          {messages.data?.items.map((m) => (
            <p key={m.id}>
              <strong>{t(m.sender.name)}</strong> · {m.body}
            </p>
          ))}
          <Pager
            page={page}
            total={messages.data?.total ?? 0}
            setPage={setPage}
          />
          <button onClick={messages.reload} className="text-primary-600">
            {t("Refresh messages")}
          </button>
          <form className="space-y-2" onSubmit={send}>
            <label className="block">
              {t("Message")}
              <input
                name="body"
                className={fieldClass}
                required
                maxLength={1500}
              />
            </label>
            <button className={actionClass} disabled={busy}>
              {t("Send message")}
            </button>
          </form>
          {error && <p role="alert">{t(error)}</p>}
        </div>
      )}
    </div>
  );
}
export function Orders() {
  const t = useTranslation();
  const { pathname } = useLocation();
  return (
    <Shell title={t(pathname === "/activity" ? "Recent Activity" : "Orders")}>
      <AuthGate roles={["consumer", "farmer"]}>
        <OrderList />
      </AuthGate>
    </Shell>
  );
}
function SavedList() {
  const t = useTranslation();
  const favorites = useResource<Favorite[]>("/favorites"),
    [error, setError] = useState("");
  async function remove(id: string) {
    try {
      await apiRequest("/favorites/" + id, "PUT", { saved: false });
      favorites.reload();
    } catch (e) {
      setError(failure(e));
    }
  }
  return (
    <>
      <FetchState {...favorites} />
      {favorites.data?.length === 0 && (
        <p>{t("No saved farmers yet. Save a farmer from any listing.")}</p>
      )}
      {favorites.data?.map(({ farmer: f }) => (
        <div key={f.userId} className="flex justify-between border-b py-3">
          <Link
            className="text-primary-600"
            to={"/marketplace?farmer=" + f.userId}
          >
            {f.displayName}
          </Link>
          <button onClick={() => remove(f.userId)}>{t("Remove")}</button>
        </div>
      ))}
      {error && <p role="alert">{t(error)}</p>}
    </>
  );
}
export function Favorites() {
  const t = useTranslation();
  return (
    <Shell title={t("Saved Farmers")}>
      <AuthGate roles={["consumer"]}>
        <SavedList />
      </AuthGate>
    </Shell>
  );
}
