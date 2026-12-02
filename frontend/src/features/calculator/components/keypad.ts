import type { Key } from "../model/calculatorSlice";

export type CalculatorButton = {
  label: string;
  name?: string;
  key: Key;
};

function digit(value: string): CalculatorButton {
  return { label: value, key: { type: "digit", digit: value } };
}

export const utilities: CalculatorButton[] = [
  { label: "AC", name: "Clear all", key: { type: "clear" } },
  { label: "±", name: "Toggle sign", key: { type: "sign" } },
  {
    label: "%",
    name: "Percentage",
    key: { type: "unary", operation: "percentage" },
  },
  {
    label: "√",
    name: "Square root",
    key: { type: "unary", operation: "sqrt" },
  },
  { label: "xʸ", name: "Power", key: { type: "binary", operation: "power" } },
];

export const keypad: CalculatorButton[] = [
  digit("7"),
  digit("8"),
  digit("9"),
  { label: "÷", name: "Divide", key: { type: "binary", operation: "divide" } },
  digit("4"),
  digit("5"),
  digit("6"),
  {
    label: "×",
    name: "Multiply",
    key: { type: "binary", operation: "multiply" },
  },
  digit("1"),
  digit("2"),
  digit("3"),
  {
    label: "−",
    name: "Subtract",
    key: { type: "binary", operation: "subtract" },
  },
  { label: "⌫", name: "Backspace", key: { type: "backspace" } },
  digit("0"),
  { label: ".", name: "Decimal point", key: { type: "decimal" } },
  { label: "+", name: "Add", key: { type: "binary", operation: "add" } },
  { label: "=", name: "Equals", key: { type: "equals" } },
];
