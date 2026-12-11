import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AppContext,
  type Account,
  type AppState,
  type SessionState,
} from "./useApp";
import { apiRequest, RequestError } from "../api";
import { guestCart, saveGuest } from "./cart";
import type { CartLine, Product } from "../types";
const localeFiles = import.meta.glob<{ default: Record<string, string> }>(
  "../locales/*.json",
);
export function AppProvider({ children }: { children: ReactNode }) {
  const [account, setUser] = useState<Account | null>(null);
  const [status, setStatus] = useState<SessionState>("loading");
  const [language, setLanguage] = useState(
    () => localStorage.getItem("kisaan.locale") ?? "en",
  );
  const [dictionary, setDictionary] = useState<Record<string, string>>({});
  useEffect(() => {
    let active = true;
    const load = localeFiles["../locales/" + language + ".json"];
    if (!load) {
      setDictionary({});
      return;
    }
    void load()
      .then((module) => {
        if (active) setDictionary(module.default);
      })
      .catch(() => {
        if (active) setLanguage("en");
      });
    return () => {
      active = false;
    };
  }, [language]);
  const [cart, setCart] = useState<AppState["cart"]>([]);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("kisaan.theme") ?? "light",
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("kisaan.theme", theme);
  }, [theme]);
  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem("kisaan.locale", language);
  }, [language]);
  const [cartReady, setCartReady] = useState(false),
    [cartError, setCartError] = useState(""),
    [revision, setRevision] = useState(0);
  const cartEpoch = useRef(0),
    queue = useRef(Promise.resolve());
  useEffect(() => {
    const epoch = ++cartEpoch.current;
    setCartReady(false);
    setCartError("");
    setCart([]);
    if (status === "loading" || status === "error") return;
    const guest = guestCart();
    if (!account || account.role !== "consumer") {
      setCart(account ? [] : guest.items);
      setCartReady(true);
      return;
    }
    const read = async () => {
      let items: CartLine[];
      if (guest.items.length) {
        try {
          items = await apiRequest<CartLine[]>("/cart/import", "POST", {
            key: guest.key,
            items: guest.items.map((i) => ({
              id: i.product.id,
              quantity: i.quantity,
            })),
          });
          if (epoch === cartEpoch.current) saveGuest([]);
        } catch (e) {
          if (
            !(e instanceof RequestError) ||
            ![404, 409, 422].includes(e.status)
          )
            throw e;
          if (epoch === cartEpoch.current) {
            saveGuest([]);
            setCartError(
              "Some guest items are unavailable. Please add them again.",
            );
          }
          items = await apiRequest<CartLine[]>("/cart");
        }
      } else items = await apiRequest<CartLine[]>("/cart");
      if (epoch === cartEpoch.current) {
        setCart(items);
        setCartReady(true);
      }
    };
    void read().catch((e: Error) => {
      if (epoch === cartEpoch.current) setCartError(e.message);
    });
    return () => {
      cartEpoch.current = epoch + 1;
    };
  }, [account, status, revision]);
  function change(product: Product, quantity: number, add: boolean) {
    if (!cartReady || !Number.isInteger(quantity) || quantity < 0) return;
    if (account && account.role !== "consumer") {
      setCartError("Use a consumer account to shop.");
      return;
    }
    if (!account) {
      const current =
        cart.find((i) => i.product.id === product.id)?.quantity ?? 0;
      const count = add ? current + quantity : quantity;
      if (count > product.quantity) {
        setCartError("The requested quantity exceeds the available stock.");
        return;
      }
      const next = cart.filter((i) => i.product.id !== product.id);
      if (count > 0) next.push({ product, quantity: count });
      setCart(next);
      saveGuest(next);
      return;
    }
    const epoch = cartEpoch.current;
    queue.current = queue.current
      .then(async () => {
        if (epoch !== cartEpoch.current) return;
        const next = await apiRequest<CartLine[]>(
          "/cart/" + product.id,
          "PUT",
          { quantity, add },
        );
        if (epoch === cartEpoch.current) setCart(next);
      })
      .catch((e: Error) => {
        if (epoch === cartEpoch.current) setCartError(e.message);
      });
  }
  const version = useRef(0);
  const applyAccount = useCallback((next: Account | null) => {
    version.current++;
    setUser(next);
    setStatus(next ? "authenticated" : "guest");
  }, []);
  const invalidateRequests = useCallback(() => {
    version.current++;
  }, []);
  const reloadSession = useCallback(async () => {
    const request = ++version.current;
    setStatus("loading");
    try {
      const user = await apiRequest<Account>("/me");
      if (version.current === request) applyAccount(user);
    } catch (error) {
      if (version.current !== request) return;
      if (error instanceof RequestError && error.status === 401)
        applyAccount(null);
      else {
        setUser(null);
        setStatus("error");
      }
    }
  }, [applyAccount]);
  useEffect(() => {
    void reloadSession();
    return invalidateRequests;
  }, [reloadSession, invalidateRequests]);
  const value: AppState = {
    account,
    currentUser: account ?? { name: "Guest", role: "consumer" },
    status,
    language,
    dictionary,
    setLanguage,
    cart,
    setAccount(next) {
      if (account?.id !== next?.id) setCart([]);
      applyAccount(next);
    },
    reloadSession,
    theme,
    toggleTheme: () => setTheme(theme === "dark" ? "light" : "dark"),
    cartReady,
    cartError,
    reloadCart: () => setRevision((n) => n + 1),
    dismissCartError: () => setCartError(""),
    addToCart: (product, q) => change(product, q, true),
    updateCartQuantity: (id, q) => {
      const item = cart.find((i) => i.product.id === id);
      if (item) change(item.product, q, false);
    },
    removeFromCart: (id) => {
      const item = cart.find((i) => i.product.id === id);
      if (item) change(item.product, 0, false);
    },
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
