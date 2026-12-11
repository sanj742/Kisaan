import { useTranslation } from "../i18n";
import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useApp, type Account } from "../context/useApp";
import { apiRequest } from "../api";
import { useResource } from "../useResource";
import type { Page, Product } from "../types";
import {
  AuthGate,
  FetchState,
  Pager,
  Shell,
  actionClass,
  fieldClass,
} from "../components/States";
function Listings() {
  const t = useTranslation();
  const [page, setPage] = useState(1),
    list = useResource<Page<Product>>("/farmer/products?page=" + page);
  return (
    <>
      <Link className={actionClass} to="/add-product">
        {t("Add New Product")}
      </Link>
      <FetchState {...list} />
      {list.data?.total === 0 && <p>{t("No listings yet.")}</p>}
      {list.data?.items.map((p) => (
        <article className="flex justify-between border-b py-3" key={p.id}>
          <div>
            <strong>{t(p.name)}</strong>
            <p>
              {t(p.quantity)} {t(p.unit)} ·{" "}
              {t(p.published ? "Published" : "Hidden")}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-4">
            {p.published && (
              <Link className="text-primary-600" to={"/product/" + p.id}>
                {t("View listing")}
              </Link>
            )}
            <Link className="text-primary-600" to={"/inventory/" + p.id}>
              {t("Edit listing")}
            </Link>
          </div>
        </article>
      ))}
      <Pager page={page} total={list.data?.total ?? 0} setPage={setPage} />
    </>
  );
}
export function Inventory() {
  const t = useTranslation();
  return (
    <Shell title={t("Manage Inventory")}>
      <AuthGate roles={["farmer"]}>
        <Listings />
      </AuthGate>
    </Shell>
  );
}
function ListingFields({ product }: { product?: Product }) {
  const t = useTranslation();

  const navigate = useNavigate(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [savedId, setSavedId] = useState(product?.id),
    [revision, setRevision] = useState(product?.revision);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const file = form.get("photo") as File | null;
    try {
      if (file && file.size > 3 * 1024 * 1024)
        throw Error("Choose an image smaller than 3 MB.");
      const body = {
        name: form.get("name"),
        description: form.get("description"),
        category: form.get("category"),
        region: form.get("region"),
        unit: form.get("unit"),
        price: Number(form.get("price")),
        quantity: Number(form.get("quantity")),
        organic: form.has("organic"),
        harvestDate: form.get("harvestDate"),
        published: form.has("published"),
      };
      const row = await apiRequest<Product>(
        "/farmer/products" + (savedId ? "/" + savedId : ""),
        savedId ? "PUT" : "POST",
        savedId ? { ...body, revision } : body,
      );
      setSavedId(row.id);
      setRevision(row.revision);
      if (file?.size) {
        const response = await fetch(
          "/api/v1/farmer/products/" + row.id + "/photo",
          { method: "PUT", headers: { "Content-Type": file.type }, body: file },
        );
        if (!response.ok)
          throw Error("Listing saved. Choose a valid photo and save again.");
      }
      navigate("/inventory");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save changes.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
      <label>
        {t("Product name")}
        <input
          className={fieldClass}
          name="name"
          defaultValue={product?.name}
          minLength={2}
          maxLength={120}
          required
        />
      </label>
      <label>
        {t("Category")}
        <select
          name="category"
          className={fieldClass}
          defaultValue={product?.category}
        >
          {["Grains", "Vegetables", "Fruits", "Pulses", "Spices", "Other"].map(
            (s) => (
              <option key={s} value={s}>
                {t(s)}
              </option>
            ),
          )}
        </select>
      </label>
      <label className="md:col-span-2">
        {t("Description")}
        <textarea
          className={fieldClass}
          name="description"
          minLength={5}
          maxLength={2000}
          defaultValue={product?.description}
          required
        />
      </label>
      <label>
        {t("Region")}
        <input
          className={fieldClass}
          name="region"
          minLength={2}
          maxLength={80}
          defaultValue={product?.location}
          required
        />
      </label>
      <label>
        {t("Harvest date")}
        <input
          className={fieldClass}
          type="date"
          name="harvestDate"
          defaultValue={product?.harvestDate}
          required
        />
      </label>
      <label>
        {t("Unit")}
        <select name="unit" className={fieldClass} defaultValue={product?.unit}>
          {["kg", "dozen", "piece", "litre", "box"].map((s) => (
            <option key={s} value={s}>
              {t(s)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t("Price per unit (₹)")}
        <input
          className={fieldClass}
          name="price"
          type="number"
          min=".01"
          step=".01"
          max="100000"
          defaultValue={product?.price}
          required
        />
      </label>
      <label>
        {t("Available quantity")}
        <input
          className={fieldClass}
          type="number"
          min="0"
          max="100000"
          step="1"
          name="quantity"
          defaultValue={product?.quantity}
          required
        />
      </label>
      <label>
        {t("Product photo")}
        <input
          className={fieldClass}
          type="file"
          name="photo"
          accept="image/jpeg,image/png,image/webp"
        />
      </label>
      <label>
        <input
          type="checkbox"
          name="organic"
          defaultChecked={product?.isOrganic}
        />
        {t(" Organic")}
      </label>
      <label>
        <input
          type="checkbox"
          name="published"
          defaultChecked={product?.published ?? true}
        />
        {t(" Publish listing")}
      </label>
      {error && (
        <p role="alert" className="md:col-span-2">
          {t(error)}
        </p>
      )}
      <button className={actionClass} disabled={busy}>
        {t("Save listing")}
      </button>
    </form>
  );
}
function Editor() {
  const { id } = useParams(),
    data = useResource<Product>(id ? "/farmer/products/" + id : null);
  return (
    <>
      <FetchState {...data} />
      {(!id || data.data) && <ListingFields key={id} product={data.data} />}
    </>
  );
}
function GuestListing() {
  const t = useTranslation();
  const { setAccount } = useApp();
  const config = useResource<{ demoFarmer: boolean }>("/prototype");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function start() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      setAccount(await apiRequest<Account>("/auth/demo-farmer", "POST", {}));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load your account.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <FetchState {...config} />
      {config.data?.demoFarmer && (
        <>
          <p>
            {t(
              "Try publishing a practice listing. You can edit it from this browser while your demo session is active.",
            )}
          </p>
          <button className={actionClass} onClick={start} disabled={busy}>
            {t("Try as demo farmer")}
          </button>
        </>
      )}
      {error && <p role="alert">{t(error)}</p>}
      <div className="flex flex-wrap gap-4">
        <Link
          className="text-primary-600 underline"
          to="/register?role=farmer&next=%2Fadd-product"
        >
          {t("Join as Farmer")}
        </Link>
        <Link
          className="text-primary-600 underline"
          to="/login?next=%2Fadd-product"
        >
          {t("Sign in")}
        </Link>
      </div>
    </>
  );
}
export function EditListing() {
  const t = useTranslation();
  const { id } = useParams();
  const { status } = useApp();
  return (
    <Shell title={t(id ? "Edit listing" : "Add New Product")}>
      {status === "guest" && !id ? (
        <GuestListing />
      ) : (
        <AuthGate roles={["farmer"]}>
          <Editor />
        </AuthGate>
      )}
    </Shell>
  );
}
