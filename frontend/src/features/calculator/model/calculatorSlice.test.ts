import { describe, expect, it } from "vitest";
import {
  calculatorReducer as reduce,
  calculationSucceeded,
  keyPressed,
  planCalculation,
  selectDisplay,
} from "./calculatorSlice";
import type { Key } from "./calculatorSlice";

const input = (...keys: Key[]) =>
  keys.reduce(
    (state, key) => reduce(state, keyPressed(key)),
    reduce(undefined, { type: "init" }),
  );

const digit = (value: string): Key => ({ type: "digit", digit: value });

describe("calculator state", () => {
  it("replaces leading zeros and allows only one decimal separator", () => {
    const state = input(
      digit("0"),
      digit("0"),
      digit("7"),
      { type: "decimal" },
      { type: "decimal" },
      digit("5"),
    );
    expect(selectDisplay(state).text).toBe("7.5");
  });

  it("composes negative input, truncates long entries and recovers from backspace", () => {
    const negative = input(
      { type: "sign" },
      digit("2"),
      { type: "decimal" },
      digit("3"),
    );
    expect(selectDisplay(negative).text).toBe("−2.3");
    const long = input(...Array.from("12345678901234567890", digit));
    expect(selectDisplay(long).text).toBe("1234567890123456");
    const empty = input(
      { type: "sign" },
      { type: "backspace" },
      { type: "backspace" },
    );
    expect(selectDisplay(empty).text).toBe("0");
  });

  it("updates the pending operator before entering its second operand", () => {
    const state = input(
      digit("2"),
      { type: "binary", operation: "add" },
      { type: "binary", operation: "divide" },
    );
    expect(selectDisplay(state)).toEqual({ text: "2", expression: "2 ÷" });
    expect(planCalculation(state, { type: "equals" })).toBeUndefined();
    expect(
      planCalculation(state, { type: "unary", operation: "sqrt" }),
    ).toBeUndefined();
    expect(selectDisplay(reduce(state, keyPressed({ type: "clear" })))).toEqual(
      { text: "0", expression: "" },
    );
  });

  it("retains the full result for continued arithmetic and edits its sign", () => {
    const state = input(
      digit("1"),
      { type: "binary", operation: "divide" },
      digit("3"),
    );
    const calculation = planCalculation(state, { type: "equals" });
    if (!calculation) throw new Error("Expected a binary calculation.");
    const result = 0.3333333333333333;
    const completed = reduce(
      state,
      calculationSucceeded({ calculation, result }),
    );

    expect(selectDisplay(completed).text).toBe("0.333333333333");
    expect(planCalculation(completed, { type: "equals" })).toBeUndefined();
    expect(
      planCalculation(completed, { type: "unary", operation: "percentage" })
        ?.request.a,
    ).toBe(result);
    const signed = reduce(completed, keyPressed({ type: "sign" }));
    expect(
      planCalculation(signed, { type: "unary", operation: "sqrt" })?.request.a,
    ).toBe(-result);
  });
});
