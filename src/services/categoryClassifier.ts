import type { CategoryCode } from '../data/categories.ts';

/**
 * Architectural contract for future assisted research-category classification.
 * Per platform specification, no simulated or mock classification is active.
 * Any future provider must return reviewable suggestions that require explicit
 * user approval before updating a project's primary scientific category.
 */

export interface ClassificationInput {
  title: string;
  abstract: string;
  methodology?: string;
  contribution?: string;
  language: 'ar' | 'en';
}

export interface ClassificationSuggestion {
  categoryCode: CategoryCode;
  rationale: string;
  requiresUserApproval: true;
}

export type ClassificationResponse =
  | { status: 'unavailable'; suggestions: [] }
  | { status: 'ready'; suggestions: ClassificationSuggestion[] };

export interface CategoryClassifierProvider {
  readonly isConfigured: boolean;
  suggestCategories(input: ClassificationInput): Promise<ClassificationResponse>;
}

export const defaultCategoryClassifier: CategoryClassifierProvider = {
  isConfigured: false,
  async suggestCategories(): Promise<ClassificationResponse> {
    return {
      status: 'unavailable',
      suggestions: [],
    };
  },
};
