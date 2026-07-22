// src/store/index.js or wherever you configure your store
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/auth-slice";
import userPersonalReducer from "./slices/user-personal";
import projectReducer from "./slices/project-slice"; 

export const store = configureStore({
  reducer: {
    auth: authReducer,
    userPersonal: userPersonalReducer,
    project: projectReducer, // Add this
  },
});