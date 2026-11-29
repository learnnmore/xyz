import { createSlice } from '@reduxjs/toolkit';

const companySlice = createSlice({
  name: 'company',
  initialState: {
    profile: null,
    managers: [], // Each item: { managerId, name, email, employees: [ { id, name, email, designation } ] }
  },
  reducers: {
    setCompanyProfile: (state, action) => {
      state.profile = action.payload;
    },
    clearCompanyProfile: (state) => {
      state.profile = null;
      state.managers = [];
    },
    setManagersWithEmployees: (state, action) => {
      // Replace all managers data
      state.managers = action.payload;
    },
    updateManagerEmployees: (state, action) => {
      const { managerId, employees } = action.payload;
      const manager = state.managers.find(m => m.managerId === managerId);
      if (manager) {
        manager.employees = employees;
      }
    },
    clearManagers: (state) => {
      state.managers = [];
    }
  },
});

export const {
  setCompanyProfile,
  clearCompanyProfile,
  setManagersWithEmployees,
  updateManagerEmployees,
  clearManagers
} = companySlice.actions;

export default companySlice.reducer;
