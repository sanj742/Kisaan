import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "./api";
export function useResource<T>(path: string | null) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    path: string;
    revision: number;
    data?: T;
    error?: string;
  }>();
  useEffect(() => {
    if (!path) return;
    let active = true;
    const controller = new AbortController();
    apiRequest<T>(path, "GET", undefined, controller.signal)
      .then((data) => {
        if (active) setResult({ path, revision, data });
      })
      .catch((e: Error) => {
        if (active) setResult({ path, revision, error: e.message });
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [path, revision]);
  const current =
    result?.path === path && result.revision === revision ? result : undefined;
  const reload = useCallback(() => setRevision((n) => n + 1), []);
  return {
    data: current?.data,
    error: current?.error,
    loading: !!path && !current,
    reload,
  };
}
