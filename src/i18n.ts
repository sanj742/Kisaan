import { useApp } from "./context/useApp";
export function useTranslation() {
  const { dictionary } = useApp();
  return function translate<T>(value: T): T {
    if (!dictionary || typeof value !== "string") return value;
    const key = value.trim().replace(/\s+/g, " ");
    if (!Object.prototype.hasOwnProperty.call(dictionary, key)) return value;
    return (value.slice(0, value.length - value.trimStart().length) +
      dictionary[key] +
      value.slice(value.trimEnd().length)) as T;
  };
}
