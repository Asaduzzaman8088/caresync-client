import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";

export const fetcher = <T,>(path: string) => apiGet<T>(path);

export function useDebouncedValue<T>(value: T, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
