import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector, useStore } from "react-redux";
import { calculatorApi } from "../features/calculator/api/calculatorApi";
import { calculatorReducer } from "../features/calculator/model/calculatorSlice";

export function createStore() {
  return configureStore({
    reducer: {
      calculator: calculatorReducer,
      [calculatorApi.reducerPath]: calculatorApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(calculatorApi.middleware),
  });
}

type AppStore = ReturnType<typeof createStore>;
type RootState = ReturnType<AppStore["getState"]>;

export const useAppDispatch = useDispatch.withTypes<AppStore["dispatch"]>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppStore = useStore.withTypes<AppStore>();
