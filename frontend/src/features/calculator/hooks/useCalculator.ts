import { useCallback, useEffect, useRef } from "react";
import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "../../../app/store";
import {
  getErrorMessage,
  unexpectedError,
  useCalculateMutation,
} from "../api/calculatorApi";
import {
  calculationFailed,
  calculationSucceeded,
  keyPressed,
  planCalculation,
  selectDisplay,
} from "../model/calculatorSlice";
import type { Key } from "../model/calculatorSlice";

export function useCalculator() {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const state = useAppSelector((root) => root.calculator);
  const [calculate, { isLoading }] = useCalculateMutation();
  const active = useRef<ReturnType<typeof calculate> | null>(null);

  useEffect(() => {
    return () => {
      const request = active.current;
      active.current = null;
      request?.abort();
    };
  }, []);

  const press = useCallback(
    (key: Key) => {
      if (key.type === "clear") {
        const request = active.current;
        active.current = null;
        request?.abort();
        request?.reset();
        dispatch(keyPressed(key));
        return;
      }
      if (active.current) return;

      const calculation = planCalculation(store.getState().calculator, key);
      if (!calculation) {
        dispatch(keyPressed(key));
        return;
      }

      const request = calculate(calculation.request);
      active.current = request;
      const fail = (message: string) => {
        dispatch(
          calculationFailed({ expression: calculation.expression, message }),
        );
      };
      void request.unwrap().then(
        (response) => {
          if (active.current !== request) return;
          active.current = null;
          const result = response?.result;
          if (typeof result !== "number" || !Number.isFinite(result)) {
            fail(unexpectedError);
            return;
          }
          dispatch(calculationSucceeded({ calculation, result }));
        },
        (error: unknown) => {
          if (active.current !== request) return;
          active.current = null;
          fail(getErrorMessage(error));
        },
      );
    },
    [calculate, dispatch, store],
  );

  return {
    display: selectDisplay(state),
    pending: state.pending?.operation,
    isLoading,
    press,
  };
}
