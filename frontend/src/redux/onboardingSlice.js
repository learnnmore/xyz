import { createSlice } from "@reduxjs/toolkit";

const onboardingSlice = createSlice({
  name: "onboarding",
  initialState: {
    employees: [],
  },
  reducers: {
    setOnboardingEmployees: (state, action) => {
      state.employees = action.payload;
    },
    clearOnboardingEmployees: (state) => {
      state.employees = [];
    },
  },
});

export const { setOnboardingEmployees, clearOnboardingEmployees } =
  onboardingSlice.actions;
export default onboardingSlice.reducer;
