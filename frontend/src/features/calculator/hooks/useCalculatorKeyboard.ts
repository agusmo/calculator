import { useEffect } from "react";
import type { Key } from "../model/calculatorSlice";

const shortcuts: Readonly<Record<string, Key | undefined>> = {
  ".": { type: "decimal" },
  ",": { type: "decimal" },
  "+": { type: "binary", operation: "add" },
  "-": { type: "binary", operation: "subtract" },
  "*": { type: "binary", operation: "multiply" },
  "/": { type: "binary", operation: "divide" },
  "^": { type: "binary", operation: "power" },
  "%": { type: "unary", operation: "percentage" },
  "=": { type: "equals" },
  Enter: { type: "equals" },
  Escape: { type: "clear" },
  Backspace: { type: "backspace" },
};

export function useCalculatorKeyboard(press: (key: Key) => void) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.isComposing
      )
        return;
      const target = event.target;
      if (target instanceof HTMLElement) {
        if (
          target.isContentEditable ||
          target.matches("input, textarea, select")
        )
          return;
        if (event.key === "Enter" && target.closest("button, a")) return;
      }
      const key: Key | undefined = /^[0-9]$/.test(event.key)
        ? { type: "digit", digit: event.key }
        : Object.hasOwn(shortcuts, event.key)
          ? shortcuts[event.key]
          : undefined;
      if (!key) return;
      event.preventDefault();
      press(key);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [press]);
}
