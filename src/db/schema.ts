import { relations } from 'drizzle-orm';
import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  preferredLang: text('preferred_lang').notNull().default('ar'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const researchCategories = pgTable('research_categories', {
  code: text('code').primaryKey(),
  displayOrder: integer('display_order').notNull(),
  domainGroup: text('domain_group').notNull(),
  nameAr: text('name_ar').notNull(),
  nameEn: text('name_en').notNull(),
  descriptionAr: text('description_ar').notNull(),
  descriptionEn: text('description_en').notNull(),
  iconKey: text('icon_key').notNull(),
  subcategoriesJson: text('subcategories_json').notNull().default('[]'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  categoryCode: text('category_code')
    .references(() => researchCategories.code)
    .notNull(),
  title: text('title').notNull(),
  abstract: text('abstract').notNull().default(''),
  methodology: text('methodology').notNull().default(''),
  contribution: text('contribution').notNull().default(''),
  status: text('status').notNull().default('active'),
  year: integer('year').notNull().default(2026),
  keywords: text('keywords').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const studies = pgTable('studies', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  projectId: integer('project_id').references(() => projects.id, {
    onDelete: 'set null',
  }),
  categoryCode: text('category_code')
    .references(() => researchCategories.code)
    .notNull(),
  title: text('title').notNull(),
  authors: text('authors').notNull().default(''),
  publicationYear: integer('publication_year').notNull().default(2025),
  sourceVenue: text('source_venue').notNull().default(''),
  doiOrUrl: text('doi_or_url').notNull().default(''),
  summary: text('summary').notNull().default(''),
  methodology: text('methodology').notNull().default(''),
  keyFindings: text('key_findings').notNull().default(''),
  limitations: text('limitations').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const comparisons = pgTable('comparisons', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  categoryCode: text('category_code')
    .references(() => researchCategories.code)
    .notNull(),
  title: text('title').notNull(),
  studyIdsJson: text('study_ids_json').notNull().default('[]'),
  criteriaJson: text('criteria_json').notNull().default('{}'),
  synthesis: text('synthesis').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const researchGaps = pgTable('research_gaps', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  categoryCode: text('category_code')
    .references(() => researchCategories.code)
    .notNull(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  evidenceSummary: text('evidence_summary').notNull().default(''),
  severity: text('severity').notNull().default('moderate'),
  status: text('status').notNull().default('open'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notebookEntries = pgTable('notebook_entries', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  projectId: integer('project_id').references(() => projects.id, {
    onDelete: 'set null',
  }),
  categoryCode: text('category_code')
    .references(() => researchCategories.code)
    .notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  entryType: text('entry_type').notNull().default('observation'),
  entryDate: text('entry_date').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const reports = pgTable('reports', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  projectId: integer('project_id').references(() => projects.id, {
    onDelete: 'set null',
  }),
  categoryCode: text('category_code')
    .references(() => researchCategories.code)
    .notNull(),
  title: text('title').notNull(),
  reportType: text('report_type').notNull().default('progress'),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  projects: many(projects),
  studies: many(studies),
  comparisons: many(comparisons),
  researchGaps: many(researchGaps),
  notebookEntries: many(notebookEntries),
  reports: many(reports),
}));

export const categoriesRelations = relations(researchCategories, ({ many }) => ({
  projects: many(projects),
  studies: many(studies),
  comparisons: many(comparisons),
  researchGaps: many(researchGaps),
  notebookEntries: many(notebookEntries),
  reports: many(reports),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  user: one(users, { fields: [projects.userId], references: [users.id] }),
  category: one(researchCategories, {
    fields: [projects.categoryCode],
    references: [researchCategories.code],
  }),
  studies: many(studies),
  notebookEntries: many(notebookEntries),
  reports: many(reports),
}));
