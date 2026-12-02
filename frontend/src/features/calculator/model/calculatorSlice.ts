import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { binaryOperations } from "../api/contract";
import type {
  BinaryOperation,
  CalculationRequest,
  UnaryOperation,
} from "../api/contract";

export type Key =
  | { type: "digit"; digit: string }
  | { type: "binary"; operation: BinaryOperation }
  | { type: "unary"; operation: UnaryOperation }
  | { type: "decimal" | "clear" | "backspace" | "sign" | "equals" };

type Display =
  | { kind: "entry"; text: string }
  | { kind: "value"; number: number; expression?: string }
  | { kind: "waiting" }
  | { kind: "error"; message: string; expression: string };

type PendingOperation = { operation: BinaryOperation; a: number };

export type CalculatorState = {
  display: Display;
  pending: PendingOperation | null;
};

export type Calculation = {
  request: CalculationRequest;
  expression: string;
  next: BinaryOperation | null;
};

const initialState: CalculatorState = {
  display: { kind: "entry", text: "0" },
  pending: null,
};

const maxDigits = 16;

function inputNumber(display: Display): number | undefined {
  if (display.kind === "entry") return Number(display.text);
  if (display.kind === "value") return display.number;
}

function toggleSign(text: string): string {
  return text.startsWith("-") ? text.slice(1) : "-" + text;
}

export function formatNumber(value: number): string {
  return String(Number(value.toPrecision(12))).replaceAll("-", "−");
}

function formatPending(pending: PendingOperation): string {
  return `${formatNumber(pending.a)} ${binaryOperations[pending.operation]}`;
}

export function selectDisplay(state: CalculatorState) {
  const { display, pending } = state;
  switch (display.kind) {
    case "entry":
      return {
        text: display.text.replace("-", "−"),
        expression: pending ? formatPending(pending) : "",
      };
    case "waiting":
      return {
        text: formatNumber(pending?.a ?? 0),
        expression: pending ? formatPending(pending) : "",
      };
    case "value":
      return {
        text: Object.is(display.number, -0)
          ? "−0"
          : formatNumber(display.number),
        expression: pending
          ? formatPending(pending)
          : (display.expression ?? ""),
      };
    case "error":
      return {
        text: "Error",
        expression: display.expression,
        error: display.message,
      };
  }
}

export function planCalculation(
  state: CalculatorState,
  key: Key,
): Calculation | undefined {
  const value = inputNumber(state.display);
  if (value === undefined) return;

  if (key.type === "unary") {
    const operand = formatNumber(value);
    return {
      request: { operation: key.operation, a: value },
      expression: key.operation === "sqrt" ? `√(${operand})` : `${operand}%`,
      next: null,
    };
  }
  if (state.pending && (key.type === "equals" || key.type === "binary")) {
    return {
      request: { ...state.pending, b: value },
      expression: `${formatPending(state.pending)} ${formatNumber(value)} =`,
      next: key.type === "binary" ? key.operation : null,
    };
  }
}

const calculatorSlice = createSlice({
  name: "calculator",
  initialState,
  reducers: {
    keyPressed(state, { payload: key }: PayloadAction<Key>) {
      const { display } = state;
      const text = display.kind === "entry" ? display.text : "0";
      switch (key.type) {
        case "clear":
          return initialState;
        case "digit": {
          if (text.replace(/[-.]/g, "").length >= maxDigits) return;
          const sign = text.startsWith("-") ? "-" : "";
          const next =
            text === sign + "0" ? sign + key.digit : text + key.digit;
          state.display = { kind: "entry", text: next };
          break;
        }
        case "decimal":
          if (!text.includes("."))
            state.display = { kind: "entry", text: text + "." };
          break;
        case "backspace": {
          if (display.kind !== "entry") return;
          const next = text.slice(0, -1);
          state.display = {
            kind: "entry",
            text: next === "-" || next === "" ? "0" : next,
          };
          break;
        }
        case "sign":
          if (display.kind === "value") {
            const raw = Object.is(display.number, -0)
              ? "-0"
              : String(display.number);
            state.display = { kind: "value", number: Number(toggleSign(raw)) };
          } else {
            state.display = { kind: "entry", text: toggleSign(text) };
          }
          break;
        case "binary": {
          const a =
            display.kind === "waiting"
              ? state.pending?.a
              : inputNumber(display);
          if (a === undefined) return;
          state.pending = { operation: key.operation, a };
          state.display = { kind: "waiting" };
          break;
        }
      }
    },
    calculationSucceeded(
      state,
      {
        payload: { calculation, result },
      }: PayloadAction<{ calculation: Calculation; result: number }>,
    ) {
      if (calculation.next !== null) {
        state.pending = { operation: calculation.next, a: result };
        state.display = { kind: "waiting" };
      } else {
        if ("b" in calculation.request) state.pending = null;
        state.display = {
          kind: "value",
          number: result,
          expression: calculation.expression,
        };
      }
    },
    calculationFailed(
      state,
      {
        payload: { expression, message },
      }: PayloadAction<{ expression: string; message: string }>,
    ) {
      state.pending = null;
      state.display = { kind: "error", expression, message };
    },
  },
});

export const { keyPressed, calculationSucceeded, calculationFailed } =
  calculatorSlice.actions;
export const calculatorReducer = calculatorSlice.reducer;
