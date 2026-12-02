import type { Theme } from "./themeSlice";

export const themeStorageKey = "calculator.theme";

export function readBootstrappedTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function persistTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem(themeStorageKey, theme);
  } catch {
    // The selection still applies for this page when storage is blocked.
  }
}
