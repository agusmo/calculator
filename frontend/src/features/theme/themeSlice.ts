import { createSlice } from "@reduxjs/toolkit";

export type Theme = "dark" | "light";
export type ThemeState = { mode: Theme };

const initialState: ThemeState = { mode: "dark" };

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    themeToggled(state) {
      state.mode = state.mode === "light" ? "dark" : "light";
    },
  },
});

export const { themeToggled } = themeSlice.actions;
export const themeReducer = themeSlice.reducer;
