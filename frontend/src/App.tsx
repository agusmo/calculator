import { useAppDispatch, useAppSelector } from "./app/store";
import { Calculator } from "./features/calculator/components/Calculator";
import { themeToggled } from "./features/theme/themeSlice";
import styles from "./styles/App.module.css";

export default function App() {
  const theme = useAppSelector((state) => state.theme.mode);
  const dispatch = useAppDispatch();

  return (
    <main className={styles.page} data-theme={theme}>
      <Calculator
        light={theme === "light"}
        onThemeChange={() => dispatch(themeToggled())}
      />
    </main>
  );
}
