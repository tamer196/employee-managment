/** Every browser-storage key is prefixed with the repo name: the shared origin hosts several apps (System Design §15). */
export const APP_ID = 'employee-managment';
export const THEME_KEY = `${APP_ID}:theme`;
export const NAV_KEY = `${APP_ID}:nav`;

/** Reads a stored value through an allow-list. Anything else, or blocked storage, gives `null`. */
export function readAllowed<T extends string>(
  storage: Storage | undefined,
  key: string,
  allowed: readonly T[],
): T | null {
  try {
    const value = storage?.getItem(key);
    return allowed.find((a) => a === value) ?? null;
  } catch {
    return null;
  }
}

/** Stores a value. Storage can be blocked (private mode); the choice then lasts for this visit only. */
export function writeValue(storage: Storage | undefined, key: string, value: string): void {
  try {
    storage?.setItem(key, value);
  } catch {
    // ignored on purpose
  }
}
