import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/**
 * A value that only exists in the browser (today's date, storage flags).
 * Returns `serverValue` in the static HTML and during hydration, then the real
 * browser value, without a hydration mismatch.
 */
export function useClientValue<T>(getValue: () => T, serverValue: T): T {
  return useSyncExternalStore(noopSubscribe, getValue, () => serverValue);
}
