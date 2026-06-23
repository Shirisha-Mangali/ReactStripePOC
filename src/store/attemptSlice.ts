

import { createSlice,type PayloadAction } from "@reduxjs/toolkit";
import {type TestStatus } from "../types/test";

interface AttemptState {
  testId: string | null;
  startedAt: string | null; // ISO timestamp
  answers: Record<string, string>; // questionId → selectedOptionId
  currentQuestionIndex: number;
  status: TestStatus;
  timeTakenSeconds: number; // set on submit
}

const initialState: AttemptState = {
  testId: null,
  startedAt: null,
  answers: {},
  currentQuestionIndex: 0,
  status: "not_started",
  timeTakenSeconds: 0,
};

const attemptSlice = createSlice({
  name: "attempt",
  initialState,
  reducers: {
    startAttempt(state, action: PayloadAction<{ testId: string }>) {
      state.testId = action.payload.testId;
      state.startedAt = new Date().toISOString();
      state.answers = {};
      state.currentQuestionIndex = 0;
      state.status = "in_progress";
      state.timeTakenSeconds = 0;
    },

    saveAnswer(
      state,
      action: PayloadAction<{ questionId: string; optionId: string }>
    ) {
      const { questionId, optionId } = action.payload;
      state.answers[questionId] = optionId;
    },

    clearAnswer(state, action: PayloadAction<{ questionId: string }>) {
      delete state.answers[action.payload.questionId];
    },

    navigateTo(state, action: PayloadAction<number>) {
      state.currentQuestionIndex = action.payload;
    },

    submitAttempt(state, action: PayloadAction<{ timeTakenSeconds: number }>) {
      state.status = "completed";
      state.timeTakenSeconds = action.payload.timeTakenSeconds;
    },

    resetAttempt() {
      return initialState;
    },
  },
});

export const {
  startAttempt,
  saveAnswer,
  clearAnswer,
  navigateTo,
  submitAttempt,
  resetAttempt,
} = attemptSlice.actions;

export default attemptSlice.reducer;