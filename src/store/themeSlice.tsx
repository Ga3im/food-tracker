import { createSlice } from "@reduxjs/toolkit";

const saved = localStorage.getItem("theme");
const isDark = saved === "dark";

const getInitialTheme = () => {
  if (isDark) {
    document.documentElement.classList.add("dark");
  }
  return isDark;
};

export const themeSlice = createSlice({
  name: "theme",
  initialState: {
    isDark: getInitialTheme(),
  },
  reducers: {
    toggleTheme: (state) => {
      state.isDark = !state.isDark;
      document.documentElement.classList.toggle("dark", state.isDark);
      localStorage.setItem("theme", state.isDark ? "dark" : "light");
    },
  },
});

export const { toggleTheme } = themeSlice.actions;
export const themeReduser = themeSlice.reducer;
