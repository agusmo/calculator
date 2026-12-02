import { useState } from "react";
import { Calculator } from "./features/calculator/components/Calculator";
import styles from "./styles/App.module.css";

export default function App() {
  const [light, setLight] = useState(false);

  return (
    <main className={styles.page} data-theme={light ? "light" : "dark"}>
      <Calculator
        light={light}
        onThemeChange={() => setLight((current) => !current)}
      />
    </main>
  );
}
