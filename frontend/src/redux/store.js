import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import { combineReducers } from "redux";

import companyReducer from "./companySlice.js";
import managerReducer from "./managerSlice.js";
import employeeReducer from "./employeeSlice.js";
import onboardingReducer from "./onboardingSlice.js";
import chatReducer from "./chatSlice.js";

const rootReducer = combineReducers({
  company: companyReducer,
  manager: managerReducer,
  employee: employeeReducer,
  onboarding: onboardingReducer,
  chat: chatReducer,
});

const persistConfig = {
  key: "root",
  storage,
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
});

export const persistor = persistStore(store);

export default store;
export const getPersistor = () => persistor;
