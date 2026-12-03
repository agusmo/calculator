import { configureStore, createListenerMiddleware } from "@reduxjs/toolkit";
import { useDispatch, useSelector, useStore } from "react-redux";
import { calculatorApi } from "../features/calculator/api/calculatorApi";
import { calculatorReducer } from "../features/calculator/model/calculatorSlice";
import {
  persistTheme,
  readBootstrappedTheme,
} from "../features/theme/themePreference";
import { themeReducer, themeToggled } from "../features/theme/themeSlice";
import type { ThemeState } from "../features/theme/themeSlice";

export function createStore() {
  const themeListener = createListenerMiddleware<{ theme: ThemeState }>();
  themeListener.startListening({
    actionCreator: themeToggled,
    effect: (_, { getState }) => persistTheme(getState().theme.mode),
  });

  return configureStore({
    reducer: {
      calculator: calculatorReducer,
      theme: themeReducer,
      [calculatorApi.reducerPath]: calculatorApi.reducer,
    },
    preloadedState: { theme: { mode: readBootstrappedTheme() } },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware()
        .prepend(themeListener.middleware)
        .concat(calculatorApi.middleware),
  });
}

type AppStore = ReturnType<typeof createStore>;
type RootState = ReturnType<AppStore["getState"]>;

export const useAppDispatch = useDispatch.withTypes<AppStore["dispatch"]>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppStore = useStore.withTypes<AppStore>();
