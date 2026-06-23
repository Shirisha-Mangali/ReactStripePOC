import type { Module } from "../types/module";
import type { Test } from "../types/test";
import type { Question } from "../types/question";

import modulesData from "../data/modules.json";
import testsData from "../data/tests.json";
import questionsData from "../data/questions.json";

// Cast once at the boundary — JSON imports are untyped by default
const modules = modulesData as Module[];
const tests = testsData as Test[];
const questions = questionsData as Question[];

// --- Modules ---

export function getAllModules(): Module[] {
  return modules;
}

export function getModuleById(id: string): Module | undefined {
  return modules.find((m) => m.id === id);
}

export function getModuleBySlug(slug: string): Module | undefined {
  return modules.find((m) => m.slug === slug);
}

// --- Tests ---

export function getTestsByModuleId(moduleId: string): Test[] {
  return tests.filter((t) => t.moduleId === moduleId);
}

export function getTestById(id: string): Test | undefined {
  return tests.find((t) => t.id === id);
}

export function getTestBySlug(slug: string): Test | undefined {
  return tests.find((t) => t.slug === slug);
}

// --- Questions ---

export function getQuestionsByTestId(testId: string): Question[] {
  return questions.filter((q) => q.testId === testId);
}

export function getQuestionById(id: string): Question | undefined {
  return questions.find((q) => q.id === id);
}

export function getQuestionsBySectionId(sectionId: string): Question[] {
  return questions.filter((q) => q.sectionId === sectionId);
}