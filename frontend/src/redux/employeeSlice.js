import { createSlice } from '@reduxjs/toolkit';

const employeeSlice = createSlice({
  name: 'employee',
  initialState: {
    profile: null,
  },
  reducers: {
    setEmployeeProfile: (state, action) => {
      state.profile = action.payload;
    },
    clearEmployeeProfile: (state) => {
      state.profile = null;
    },
  },
});

export const { setEmployeeProfile, clearEmployeeProfile } = employeeSlice.actions;
export default employeeSlice.reducer;
