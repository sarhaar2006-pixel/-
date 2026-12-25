import type { CategoryCode, CategoryDomainGroup, SubcategoryDefinition } from '../data/categories.ts';

export type WorkspaceView =
  | 'categories'
  | 'projects'
  | 'library'
  | 'comparisons'
  | 'gaps'
  | 'notebook'
  | 'reports'
  | 'analytics';

export interface CategorySummary {
  code: CategoryCode;
  displayOrder: number;
  domainGroup: CategoryDomainGroup;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  iconKey: string;
  subcategories: SubcategoryDefinition[];
  counts: {
    projects: number;
    studies: number;
    comparisons: number;
    gaps: number;
    notebookEntries: number;
    reports: number;
  };
}

export interface ProjectRecord {
  id: number;
  categoryCode: CategoryCode;
  title: string;
  abstract: string;
  methodology: string;
  contribution: string;
  status: 'draft' | 'active' | 'review' | 'completed';
  year: number;
  keywords: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudyRecord {
  id: number;
  projectId: number | null;
  categoryCode: CategoryCode;
  title: string;
  authors: string;
  publicationYear: number;
  sourceVenue: string;
  doiOrUrl: string;
  summary: string;
  methodology: string;
  keyFindings: string;
  limitations: string;
  createdAt: string;
}

export interface ComparisonRecord {
  id: number;
  categoryCode: CategoryCode;
  title: string;
  studyIdsJson: string;
  criteriaJson: string;
  synthesis: string;
  createdAt: string;
}

export interface GapRecord {
  id: number;
  categoryCode: CategoryCode;
  title: string;
  description: string;
  evidenceSummary: string;
  severity: 'emerging' | 'moderate' | 'critical';
  status: 'open' | 'investigating' | 'addressed';
  createdAt: string;
}

export interface NotebookEntryRecord {
  id: number;
  projectId: number | null;
  categoryCode: CategoryCode;
  title: string;
  content: string;
  entryType: 'observation' | 'experiment' | 'reading' | 'milestone';
  entryDate: string;
  createdAt: string;
}

export interface ReportRecord {
  id: number;
  projectId: number | null;
  categoryCode: CategoryCode;
  title: string;
  reportType: 'literature_review' | 'progress' | 'methodology' | 'final';
  content: string;
  createdAt: string;
}
