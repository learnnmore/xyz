import { createSlice } from '@reduxjs/toolkit';

const managerSlice = createSlice({
  name: 'manager',
  initialState: {
    profile: null,
    employees: [],  
  },
  reducers: {
    setManagerProfile: (state, action) => {
      state.profile = action.payload;
    },
    clearManagerProfile: (state) => {
      state.profile = null;
      state.employees = []; 
    },
    setManagerEmployees: (state, action) => {
      state.employees = action.payload; 
    },
    clearManagerEmployees: (state) => {
      state.employees = [];
    },
  },
});

export const {
  setManagerProfile,
  clearManagerProfile,
  setManagerEmployees,
  clearManagerEmployees
} = managerSlice.actions;

export default managerSlice.reducer;
