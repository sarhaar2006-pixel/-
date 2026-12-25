import { and, asc, desc, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  comparisons,
  notebookEntries,
  projects,
  reports,
  researchCategories,
  researchGaps,
  studies,
  users,
} from './schema.ts';
import { IBDAA_CATEGORIES } from '../data/categories.ts';

function wrapDbError(context: string, error: unknown): Error {
  console.error(`Database error [${context}]:`, error);
  return new Error('Database operation failed. Please try again later.', {
    cause: error,
  });
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName = '',
) {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email, displayName })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, displayName: displayName || sql`${users.displayName}` },
      })
      .returning();
    return result[0];
  } catch (error) {
    throw wrapDbError('getOrCreateUser', error);
  }
}

export async function updateUserPreferredLang(uid: string, lang: 'ar' | 'en') {
  try {
    const result = await db
      .update(users)
      .set({ preferredLang: lang })
      .where(eq(users.uid, uid))
      .returning();
    return result[0] ?? null;
  } catch (error) {
    throw wrapDbError('updateUserPreferredLang', error);
  }
}

export async function ensureCategoriesSeeded() {
  try {
    for (const cat of IBDAA_CATEGORIES) {
      await db
        .insert(researchCategories)
        .values({
          code: cat.code,
          displayOrder: cat.displayOrder,
          domainGroup: cat.domainGroup,
          nameAr: cat.nameAr,
          nameEn: cat.nameEn,
          descriptionAr: cat.descriptionAr,
          descriptionEn: cat.descriptionEn,
          iconKey: cat.iconKey,
          subcategoriesJson: JSON.stringify(cat.subcategories),
        })
        .onConflictDoUpdate({
          target: researchCategories.code,
          set: {
            displayOrder: cat.displayOrder,
            domainGroup: cat.domainGroup,
            nameAr: cat.nameAr,
            nameEn: cat.nameEn,
            descriptionAr: cat.descriptionAr,
            descriptionEn: cat.descriptionEn,
            iconKey: cat.iconKey,
          },
        });
    }
  } catch (error) {
    throw wrapDbError('ensureCategoriesSeeded', error);
  }
}

export interface CategoryWithCounts {
  code: string;
  displayOrder: number;
  domainGroup: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  iconKey: string;
  subcategories: Array<{ code: string; nameAr: string; nameEn: string }>;
  counts: {
    projects: number;
    studies: number;
    comparisons: number;
    gaps: number;
    notebookEntries: number;
    reports: number;
  };
}

export async function listCategoriesWithRealCounts(
  userId?: number,
): Promise<CategoryWithCounts[]> {
  try {
    let categoryRows = await db
      .select()
      .from(researchCategories)
      .orderBy(asc(researchCategories.displayOrder));

    if (categoryRows.length < IBDAA_CATEGORIES.length) {
      await ensureCategoriesSeeded();
      categoryRows = await db
        .select()
        .from(researchCategories)
        .orderBy(asc(researchCategories.displayOrder));
    }

    const projectCounts = new Map<string, number>();
    const studyCounts = new Map<string, number>();
    const comparisonCounts = new Map<string, number>();
    const gapCounts = new Map<string, number>();
    const notebookCounts = new Map<string, number>();
    const reportCounts = new Map<string, number>();

    if (userId !== undefined) {
      const [pRows, sRows, cRows, gRows, nRows, rRows] = await Promise.all([
        db
          .select({
            categoryCode: projects.categoryCode,
            count: sql<number>`count(*)::int`,
          })
          .from(projects)
          .where(eq(projects.userId, userId))
          .groupBy(projects.categoryCode),
        db
          .select({
            categoryCode: studies.categoryCode,
            count: sql<number>`count(*)::int`,
          })
          .from(studies)
          .where(eq(studies.userId, userId))
          .groupBy(studies.categoryCode),
        db
          .select({
            categoryCode: comparisons.categoryCode,
            count: sql<number>`count(*)::int`,
          })
          .from(comparisons)
          .where(eq(comparisons.userId, userId))
          .groupBy(comparisons.categoryCode),
        db
          .select({
            categoryCode: researchGaps.categoryCode,
            count: sql<number>`count(*)::int`,
          })
          .from(researchGaps)
          .where(eq(researchGaps.userId, userId))
          .groupBy(researchGaps.categoryCode),
        db
          .select({
            categoryCode: notebookEntries.categoryCode,
            count: sql<number>`count(*)::int`,
          })
          .from(notebookEntries)
          .where(eq(notebookEntries.userId, userId))
          .groupBy(notebookEntries.categoryCode),
        db
          .select({
            categoryCode: reports.categoryCode,
            count: sql<number>`count(*)::int`,
          })
          .from(reports)
          .where(eq(reports.userId, userId))
          .groupBy(reports.categoryCode),
      ]);

      pRows.forEach((r) => projectCounts.set(r.categoryCode, r.count));
      sRows.forEach((r) => studyCounts.set(r.categoryCode, r.count));
      cRows.forEach((r) => comparisonCounts.set(r.categoryCode, r.count));
      gRows.forEach((r) => gapCounts.set(r.categoryCode, r.count));
      nRows.forEach((r) => notebookCounts.set(r.categoryCode, r.count));
      rRows.forEach((r) => reportCounts.set(r.categoryCode, r.count));
    }

    return categoryRows.map((row) => {
      let subcategories: Array<{ code: string; nameAr: string; nameEn: string }> = [];
      try {
        subcategories = JSON.parse(row.subcategoriesJson || '[]');
      } catch {
        subcategories = [];
      }
      return {
        code: row.code,
        displayOrder: row.displayOrder,
        domainGroup: row.domainGroup,
        nameAr: row.nameAr,
        nameEn: row.nameEn,
        descriptionAr: row.descriptionAr,
        descriptionEn: row.descriptionEn,
        iconKey: row.iconKey,
        subcategories,
        counts: {
          projects: projectCounts.get(row.code) ?? 0,
          studies: studyCounts.get(row.code) ?? 0,
          comparisons: comparisonCounts.get(row.code) ?? 0,
          gaps: gapCounts.get(row.code) ?? 0,
          notebookEntries: notebookCounts.get(row.code) ?? 0,
          reports: reportCounts.get(row.code) ?? 0,
        },
      };
    });
  } catch (error) {
    throw wrapDbError('listCategoriesWithRealCounts', error);
  }
}

// --- Projects ---
export async function listProjectsForUser(
  userId: number,
  filters: { categoryCode?: string; status?: string },
) {
  try {
    const conditions = [eq(projects.userId, userId)];
    if (filters.categoryCode) {
      conditions.push(eq(projects.categoryCode, filters.categoryCode));
    }
    if (filters.status) {
      conditions.push(eq(projects.status, filters.status));
    }
    return await db
      .select()
      .from(projects)
      .where(and(...conditions))
      .orderBy(desc(projects.updatedAt));
  } catch (error) {
    throw wrapDbError('listProjectsForUser', error);
  }
}

export async function createProjectForUser(
  userId: number,
  data: {
    categoryCode: string;
    title: string;
    abstract: string;
    methodology: string;
    contribution: string;
    status: string;
    year: number;
    keywords: string;
  },
) {
  try {
    const [row] = await db
      .insert(projects)
      .values({ ...data, userId })
      .returning();
    return row;
  } catch (error) {
    throw wrapDbError('createProjectForUser', error);
  }
}

export async function updateProjectForUser(
  userId: number,
  id: number,
  data: Partial<{
    categoryCode: string;
    title: string;
    abstract: string;
    methodology: string;
    contribution: string;
    status: string;
    year: number;
    keywords: string;
  }>,
) {
  try {
    const [row] = await db
      .update(projects)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(projects.id, id), eq(projects.userId, userId)))
      .returning();
    return row ?? null;
  } catch (error) {
    throw wrapDbError('updateProjectForUser', error);
  }
}

export async function deleteProjectForUser(userId: number, id: number) {
  try {
    const [row] = await db
      .delete(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, userId)))
      .returning();
    return row ?? null;
  } catch (error) {
    throw wrapDbError('deleteProjectForUser', error);
  }
}

// --- Studies (Research Library) ---
export async function listStudiesForUser(userId: number, categoryCode?: string) {
  try {
    const conditions = [eq(studies.userId, userId)];
    if (categoryCode) {
      conditions.push(eq(studies.categoryCode, categoryCode));
    }
    return await db
      .select()
      .from(studies)
      .where(and(...conditions))
      .orderBy(desc(studies.createdAt));
  } catch (error) {
    throw wrapDbError('listStudiesForUser', error);
  }
}

export async function createStudyForUser(
  userId: number,
  data: {
    projectId: number | null;
    categoryCode: string;
    title: string;
    authors: string;
    publicationYear: number;
    sourceVenue: string;
    doiOrUrl: string;
    summary: string;
    methodology: string;
    keyFindings: string;
    limitations: string;
  },
) {
  try {
    const [row] = await db
      .insert(studies)
      .values({ ...data, userId })
      .returning();
    return row;
  } catch (error) {
    throw wrapDbError('createStudyForUser', error);
  }
}

export async function deleteStudyForUser(userId: number, id: number) {
  try {
    const [row] = await db
      .delete(studies)
      .where(and(eq(studies.id, id), eq(studies.userId, userId)))
      .returning();
    return row ?? null;
  } catch (error) {
    throw wrapDbError('deleteStudyForUser', error);
  }
}

// --- Study Comparisons ---
export async function listComparisonsForUser(userId: number, categoryCode?: string) {
  try {
    const conditions = [eq(comparisons.userId, userId)];
    if (categoryCode) {
      conditions.push(eq(comparisons.categoryCode, categoryCode));
    }
    return await db
      .select()
      .from(comparisons)
      .where(and(...conditions))
      .orderBy(desc(comparisons.createdAt));
  } catch (error) {
    throw wrapDbError('listComparisonsForUser', error);
  }
}

export async function createComparisonForUser(
  userId: number,
  data: {
    categoryCode: string;
    title: string;
    studyIdsJson: string;
    criteriaJson: string;
    synthesis: string;
  },
) {
  try {
    const [row] = await db
      .insert(comparisons)
      .values({ ...data, userId })
      .returning();
    return row;
  } catch (error) {
    throw wrapDbError('createComparisonForUser', error);
  }
}

export async function deleteComparisonForUser(userId: number, id: number) {
  try {
    const [row] = await db
      .delete(comparisons)
      .where(and(eq(comparisons.id, id), eq(comparisons.userId, userId)))
      .returning();
    return row ?? null;
  } catch (error) {
    throw wrapDbError('deleteComparisonForUser', error);
  }
}

// --- Research Gaps ---
export async function listGapsForUser(userId: number, categoryCode?: string) {
  try {
    const conditions = [eq(researchGaps.userId, userId)];
    if (categoryCode) {
      conditions.push(eq(researchGaps.categoryCode, categoryCode));
    }
    return await db
      .select()
      .from(researchGaps)
      .where(and(...conditions))
      .orderBy(desc(researchGaps.createdAt));
  } catch (error) {
    throw wrapDbError('listGapsForUser', error);
  }
}

export async function createGapForUser(
  userId: number,
  data: {
    categoryCode: string;
    title: string;
    description: string;
    evidenceSummary: string;
    severity: string;
    status: string;
  },
) {
  try {
    const [row] = await db
      .insert(researchGaps)
      .values({ ...data, userId })
      .returning();
    return row;
  } catch (error) {
    throw wrapDbError('createGapForUser', error);
  }
}

export async function updateGapStatusForUser(
  userId: number,
  id: number,
  status: string,
) {
  try {
    const [row] = await db
      .update(researchGaps)
      .set({ status })
      .where(and(eq(researchGaps.id, id), eq(researchGaps.userId, userId)))
      .returning();
    return row ?? null;
  } catch (error) {
    throw wrapDbError('updateGapStatusForUser', error);
  }
}

export async function deleteGapForUser(userId: number, id: number) {
  try {
    const [row] = await db
      .delete(researchGaps)
      .where(and(eq(researchGaps.id, id), eq(researchGaps.userId, userId)))
      .returning();
    return row ?? null;
  } catch (error) {
    throw wrapDbError('deleteGapForUser', error);
  }
}

// --- Research Notebook ---
export async function listNotebookEntriesForUser(
  userId: number,
  categoryCode?: string,
) {
  try {
    const conditions = [eq(notebookEntries.userId, userId)];
    if (categoryCode) {
      conditions.push(eq(notebookEntries.categoryCode, categoryCode));
    }
    return await db
      .select()
      .from(notebookEntries)
      .where(and(...conditions))
      .orderBy(desc(notebookEntries.entryDate), desc(notebookEntries.createdAt));
  } catch (error) {
    throw wrapDbError('listNotebookEntriesForUser', error);
  }
}

export async function createNotebookEntryForUser(
  userId: number,
  data: {
    projectId: number | null;
    categoryCode: string;
    title: string;
    content: string;
    entryType: string;
    entryDate: string;
  },
) {
  try {
    const [row] = await db
      .insert(notebookEntries)
      .values({ ...data, userId })
      .returning();
    return row;
  } catch (error) {
    throw wrapDbError('createNotebookEntryForUser', error);
  }
}

export async function deleteNotebookEntryForUser(userId: number, id: number) {
  try {
    const [row] = await db
      .delete(notebookEntries)
      .where(and(eq(notebookEntries.id, id), eq(notebookEntries.userId, userId)))
      .returning();
    return row ?? null;
  } catch (error) {
    throw wrapDbError('deleteNotebookEntryForUser', error);
  }
}

// --- Reports ---
export async function listReportsForUser(userId: number, categoryCode?: string) {
  try {
    const conditions = [eq(reports.userId, userId)];
    if (categoryCode) {
      conditions.push(eq(reports.categoryCode, categoryCode));
    }
    return await db
      .select()
      .from(reports)
      .where(and(...conditions))
      .orderBy(desc(reports.createdAt));
  } catch (error) {
    throw wrapDbError('listReportsForUser', error);
  }
}

export async function createReportForUser(
  userId: number,
  data: {
    projectId: number | null;
    categoryCode: string;
    title: string;
    reportType: string;
    content: string;
  },
) {
  try {
    const [row] = await db
      .insert(reports)
      .values({ ...data, userId })
      .returning();
    return row;
  } catch (error) {
    throw wrapDbError('createReportForUser', error);
  }
}

export async function deleteReportForUser(userId: number, id: number) {
  try {
    const [row] = await db
      .delete(reports)
      .where(and(eq(reports.id, id), eq(reports.userId, userId)))
      .returning();
    return row ?? null;
  } catch (error) {
    throw wrapDbError('deleteReportForUser', error);
  }
}

// Verify project ownership for optional FK links
export async function userOwnsProject(
  userId: number,
  projectId: number,
): Promise<boolean> {
  try {
    const [row] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
    return Boolean(row);
  } catch (error) {
    throw wrapDbError('userOwnsProject', error);
  }
}
