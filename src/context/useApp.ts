import { createContext, useContext } from "react";
import type { Product } from "../types";
export type Account = {
  id: string;
  name: string;
  email: string;
  role: "consumer" | "farmer" | "admin";
  isDemo: boolean;
};
export type SessionState = "loading" | "guest" | "authenticated" | "error";
export interface AppState {
  account: Account | null;
  currentUser: Pick<Account, "name" | "role">;
  status: SessionState;
  setAccount: (account: Account | null) => void;
  reloadSession: () => void;
  language: string;
  dictionary: Record<string, string>;
  setLanguage: (locale: string) => void;
  theme: string;
  toggleTheme: () => void;
  cartReady: boolean;
  cartError: string;
  reloadCart: () => void;
  dismissCartError: () => void;
  cart: { product: Product; quantity: number }[];
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (id: string) => void;
  updateCartQuantity: (id: string, quantity: number) => void;
}
export const AppContext = createContext<AppState | null>(null);
export function useApp() {
  const state = useContext(AppContext);
  if (!state) throw new Error("AppProvider is required");
  return state;
}
