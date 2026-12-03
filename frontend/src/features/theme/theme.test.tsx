import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import pageHtml from "../../../index.html?raw";
import App from "../../App";
import { createStore } from "../../app/store";
import { themeStorageKey } from "./themePreference";
import type { Theme } from "./themeSlice";

const themeBootstrap = new DOMParser()
  .parseFromString(pageHtml, "text/html")
  .getElementById("theme-bootstrap")?.textContent;

function prefer(theme: Theme) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query === `(prefers-color-scheme: ${theme})`,
  }));
}

function bootstrapTheme() {
  if (!themeBootstrap) throw new Error("Missing first-paint theme script.");
  window.eval(themeBootstrap);
}

function mount() {
  const user = userEvent.setup();
  const store = createStore();
  const view = render(
    <Provider store={store}>
      <App />
    </Provider>,
  );
  return { user, ...view };
}

const themeButton = () => screen.getByRole("button", { name: "Light theme" });
const display = () => screen.getByLabelText("Calculator display");

beforeEach(() => {
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => {
      storage.set(key, value);
    },
  });
});

afterEach(() => {
  document.documentElement.removeAttribute("data-theme");
});

describe("theme preference", () => {
  it.each(["light", "dark"] as const)(
    "uses the %s system theme for the first paint and store initialization",
    (mode) => {
      prefer(mode);
      bootstrapTheme();
      expect(document.documentElement).toHaveAttribute("data-theme", mode);

      mount();
      expect(screen.getByRole("main")).toHaveAttribute("data-theme", mode);
      expect(themeButton()).toHaveAttribute(
        "aria-pressed",
        String(mode === "light"),
      );
      expect(window.localStorage.getItem(themeStorageKey)).toBeNull();
    },
  );

  it("disregards an invalid stored value and uses the system theme", () => {
    window.localStorage.setItem(themeStorageKey, "sepia");
    prefer("light");
    bootstrapTheme();

    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    mount();
    expect(themeButton()).toHaveAttribute("aria-pressed", "true");
  });

  it("saves each choice and restores it on a fresh page ahead of the system theme", async () => {
    prefer("dark");
    bootstrapTheme();
    const first = mount();
    await first.user.click(themeButton());
    expect(window.localStorage.getItem(themeStorageKey)).toBe("light");
    first.unmount();

    document.documentElement.removeAttribute("data-theme");
    bootstrapTheme();
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    const second = mount();
    expect(themeButton()).toHaveAttribute("aria-pressed", "true");
    await second.user.click(themeButton());
    expect(window.localStorage.getItem(themeStorageKey)).toBe("dark");
    second.unmount();

    prefer("light");
    document.documentElement.removeAttribute("data-theme");
    bootstrapTheme();
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    mount();
    expect(themeButton()).toHaveAttribute("aria-pressed", "false");
  });

  it("initializes and switches themes even when storage is inaccessible", async () => {
    prefer("light");
    const deny = () => {
      throw new DOMException("Storage is disabled", "SecurityError");
    };
    vi.stubGlobal("localStorage", { getItem: deny, setItem: deny });
    bootstrapTheme();
    expect(document.documentElement).toHaveAttribute("data-theme", "light");

    const { user } = mount();
    await user.click(themeButton());
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(screen.getByRole("main")).toHaveAttribute("data-theme", "dark");
  });

  it("preserves the entered operands and calculation result across theme changes", async () => {
    const fetch = vi
      .fn<(request: Request) => Promise<Response>>()
      .mockResolvedValue(Response.json({ result: 5 }));
    vi.stubGlobal("fetch", fetch);
    bootstrapTheme();
    const { user } = mount();
    await user.keyboard("2+3");
    await user.click(themeButton());

    expect(display()).toHaveTextContent(/^3$/);
    expect(screen.getByRole("button", { name: "Add" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "Equals" }));
    await waitFor(() => expect(display()).toHaveTextContent(/^5$/));
    const request = fetch.mock.calls[0][0];
    expect(await request.clone().json()).toEqual({
      operation: "add",
      a: 2,
      b: 3,
    });

    await user.click(themeButton());
    expect(display()).toHaveTextContent(/^5$/);
  });
});
