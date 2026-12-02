import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { CalculationRequest, CalculationResponse } from "./contract";

export const calculatorApi = createApi({
  reducerPath: "calculatorApi",
  baseQuery: fetchBaseQuery({
    baseUrl:
      import.meta.env.VITE_API_BASE_URL?.trim() || window.location.origin,
    timeout: 8000,
  }),
  endpoints: (builder) => ({
    calculate: builder.mutation<CalculationResponse, CalculationRequest>({
      query: (body) => ({
        url: "/api/v1/calculate",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const { useCalculateMutation } = calculatorApi;

export const unexpectedError =
  "The calculation could not be completed. Try again.";

export function getErrorMessage(error: unknown): string {
  if (typeof error !== "object" || error === null || !("status" in error)) {
    return unexpectedError;
  }
  if (error.status === "FETCH_ERROR" || error.status === "TIMEOUT_ERROR") {
    return "Could not reach the calculator service. Try again.";
  }
  if (
    typeof error.status === "number" &&
    error.status < 500 &&
    "data" in error
  ) {
    const data = error.data;
    if (typeof data === "object" && data !== null && "error" in data) {
      const problem = data.error;
      if (
        typeof problem === "object" &&
        problem !== null &&
        "message" in problem &&
        typeof problem.message === "string" &&
        problem.message !== ""
      ) {
        return problem.message;
      }
    }
  }
  return unexpectedError;
}
