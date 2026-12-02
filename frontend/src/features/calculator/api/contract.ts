export const binaryOperations = {
  add: "+",
  subtract: "−",
  multiply: "×",
  divide: "÷",
  power: "^",
} as const;

export type BinaryOperation = keyof typeof binaryOperations;
export type UnaryOperation = "sqrt" | "percentage";

export type CalculationRequest =
  | { operation: BinaryOperation; a: number; b: number }
  | { operation: UnaryOperation; a: number; b?: never };

export type CalculationResponse = { result: number };
