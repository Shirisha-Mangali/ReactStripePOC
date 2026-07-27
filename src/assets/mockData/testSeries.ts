import type { TestSeries } from "../../types/testSeries.types";

export const testSeries: TestSeries[] = [
  {
    id: "101",
    title: "Math Mock Test Pack",
    subjectId: "1",
    description: "50 full-length mock tests",
    price: 49,
    totalTests: 50,
    totalQuestions: 5000,
    duration: 90,
    isPremium: true,
  },
  {
    id: "102",
    title: "Physics Master Pack",
    subjectId: "2",
    description: "40 practice tests",
    price: 39,
    totalTests: 40,
    totalQuestions: 4000,
    duration: 60,
    isPremium: true,
  },
];