import { configureStore } from "@reduxjs/toolkit";
import attemptReducer from "./attemptSlice";
import paymentReducer from "./paymentSlice";

export const store = configureStore({
  reducer: {
    attempt: attemptReducer,
    payment: paymentReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;