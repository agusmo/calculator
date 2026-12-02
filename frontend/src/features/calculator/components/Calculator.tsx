import { useCalculator } from "../hooks/useCalculator";
import { useCalculatorKeyboard } from "../hooks/useCalculatorKeyboard";
import { keypad, utilities } from "./keypad";
import type { CalculatorButton } from "./keypad";
import styles from "./Calculator.module.css";

type Props = {
  light: boolean;
  onThemeChange: () => void;
};

export function Calculator({ light, onThemeChange }: Props) {
  const { display, pending, isLoading, press } = useCalculator();
  useCalculatorKeyboard(press);

  function renderButton({ label, name, key }: CalculatorButton) {
    return (
      <button
        key={label}
        type="button"
        className={styles.key}
        data-key={key.type}
        aria-label={name}
        aria-pressed={
          key.type === "binary" ? key.operation === pending : undefined
        }
        aria-disabled={isLoading && key.type !== "clear" ? true : undefined}
        onClick={() => press(key)}
      >
        {label}
      </button>
    );
  }

  return (
    <section className={styles.calculator} aria-labelledby="calculator-heading">
      <header className={styles.header}>
        <h1 id="calculator-heading">Calculator</h1>
        <button
          type="button"
          className={styles.theme}
          aria-label="Light theme"
          aria-pressed={light}
          title={light ? "Use dark theme" : "Use light theme"}
          onClick={onThemeChange}
        >
          <span aria-hidden="true" className={styles.themeIcon} />
        </button>
      </header>
      <div className={styles.display} aria-busy={isLoading}>
        <div className={styles.expression}>{display.expression}</div>
        <output
          className={styles.result}
          data-compact={display.text.length > 7}
          data-error={Boolean(display.error)}
          aria-label="Calculator display"
          aria-live={display.error ? "off" : "polite"}
        >
          {display.text}
        </output>
        {display.error && (
          <p className={styles.error} role="alert">
            {display.error}
          </p>
        )}
      </div>
      <div className={styles.utilities} role="group" aria-label="Utility keys">
        {utilities.map(renderButton)}
      </div>
      <div
        className={styles.keypad}
        role="group"
        aria-label="Number and operation keys"
      >
        {keypad.map(renderButton)}
      </div>
      <span className="visually-hidden" role="status">
        {isLoading ? "Calculating" : ""}
      </span>
    </section>
  );
}
