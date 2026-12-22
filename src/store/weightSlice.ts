import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { WeightData } from "../types";

export type weightStateType = {
  weightData: WeightData;
};

const initialState: weightStateType = {
  weightData: JSON.parse(localStorage.getItem("weightData") ?? "{}"),
};

export const weightSlice = createSlice({
  name: "weight",
  initialState,
  reducers: {
    addWeight: (
      state,
      action: PayloadAction<{
        date: string;
        weight: number;
      }>
    ) => {
      const date = action.payload.date;
      const weight = action.payload.weight;
      if (!state.weightData[date]) {
        state.weightData[date] = weight;
      }
      localStorage.setItem("weightData", JSON.stringify(state.weightData));
    },

    deleteWeight: (state) => {
      const entries = Object.entries(state.weightData);
      entries.pop();
      state.weightData = Object.fromEntries(entries);
      localStorage.setItem("weightData", JSON.stringify(state.weightData));
    },
  },
});

export const { addWeight, deleteWeight } = weightSlice.actions;
export const weightReduser = weightSlice.reducer;
