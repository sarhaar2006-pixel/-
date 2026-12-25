import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import {
  optionalAuth,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  createComparisonForUser,
  createGapForUser,
  createNotebookEntryForUser,
  createProjectForUser,
  createReportForUser,
  createStudyForUser,
  deleteComparisonForUser,
  deleteGapForUser,
  deleteNotebookEntryForUser,
  deleteProjectForUser,
  deleteReportForUser,
  deleteStudyForUser,
  getOrCreateUser,
  listCategoriesWithRealCounts,
  listComparisonsForUser,
  listGapsForUser,
  listNotebookEntriesForUser,
  listProjectsForUser,
  listReportsForUser,
  listStudiesForUser,
  updateGapStatusForUser,
  updateProjectForUser,
  updateUserPreferredLang,
  userOwnsProject,
} from './src/db/repository.ts';
import { VALID_CATEGORY_CODES } from './src/data/categories.ts';

dotenv.config();

const categoryCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .refine((val) => VALID_CATEGORY_CODES.has(val), {
    message: 'Invalid RASEEN category code',
  });

const projectSchema = z.object({
  categoryCode: categoryCodeSchema,
  title: z.string().trim().min(2).max(240),
  abstract: z.string().trim().max(4000).optional().default(''),
  methodology: z.string().trim().max(4000).optional().default(''),
  contribution: z.string().trim().max(4000).optional().default(''),
  status: z.enum(['draft', 'active', 'review', 'completed']).optional().default('active'),
  year: z.coerce.number().int().min(2000).max(2100).optional().default(2026),
  keywords: z.string().trim().max(500).optional().default(''),
});

const projectUpdateSchema = projectSchema.partial();

const studySchema = z.object({
  projectId: z.coerce.number().int().positive().nullable().optional().default(null),
  categoryCode: categoryCodeSchema,
  title: z.string().trim().min(2).max(300),
  authors: z.string().trim().max(500).optional().default(''),
  publicationYear: z.coerce.number().int().min(1900).max(2100).optional().default(2025),
  sourceVenue: z.string().trim().max(300).optional().default(''),
  doiOrUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default('')
    .refine(
      (v) => v === '' || v.startsWith('https://') || v.startsWith('http://') || v.startsWith('10.'),
      { message: 'Invalid URL or DOI format' },
    ),
  summary: z.string().trim().max(5000).optional().default(''),
  methodology: z.string().trim().max(3000).optional().default(''),
  keyFindings: z.string().trim().max(3000).optional().default(''),
  limitations: z.string().trim().max(3000).optional().default(''),
});

const comparisonSchema = z.object({
  categoryCode: categoryCodeSchema,
  title: z.string().trim().min(2).max(240),
  studyIds: z.array(z.number().int().positive()).max(10).optional().default([]),
  criteria: z
    .record(z.string(), z.string())
    .optional()
    .default({}),
  synthesis: z.string().trim().max(5000).optional().default(''),
});

const gapSchema = z.object({
  categoryCode: categoryCodeSchema,
  title: z.string().trim().min(2).max(240),
  description: z.string().trim().max(4000).optional().default(''),
  evidenceSummary: z.string().trim().max(4000).optional().default(''),
  severity: z.enum(['emerging', 'moderate', 'critical']).optional().default('moderate'),
  status: z.enum(['open', 'investigating', 'addressed']).optional().default('open'),
});

const notebookSchema = z.object({
  projectId: z.coerce.number().int().positive().nullable().optional().default(null),
  categoryCode: categoryCodeSchema,
  title: z.string().trim().min(2).max(240),
  content: z.string().trim().min(1).max(8000),
  entryType: z
    .enum(['observation', 'experiment', 'reading', 'milestone'])
    .optional()
    .default('observation'),
  entryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .default(() => new Date().toISOString().slice(0, 10)),
});

const reportSchema = z.object({
  projectId: z.coerce.number().int().positive().nullable().optional().default(null),
  categoryCode: categoryCodeSchema,
  title: z.string().trim().min(2).max(240),
  reportType: z
    .enum(['literature_review', 'progress', 'methodology', 'final'])
    .optional()
    .default('progress'),
  content: z.string().trim().min(1).max(16000),
});

function parseIdParam(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

async function resolveUser(req: AuthRequest) {
  return getOrCreateUser(
    req.user!.uid,
    req.user!.email ?? '',
    req.user!.name ?? '',
  );
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));

  // Categories catalog (public read, enriched with real user-scoped counts when signed in)
  app.get('/api/categories', optionalAuth, async (req: AuthRequest, res) => {
    try {
      let userId: number | undefined;
      if (req.user?.uid) {
        const dbUser = await resolveUser(req);
        userId = dbUser?.id;
      }
      const categories = await listCategoriesWithRealCounts(userId);
      res.json({ categories, authenticated: Boolean(userId) });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to load categories';
      res.status(500).json({ error: msg });
    }
  });

  // User profile sync & language preference
  app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const dbUser = await resolveUser(req);
      res.json({ user: dbUser });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to load profile';
      res.status(500).json({ error: msg });
    }
  });

  app.patch('/api/me/lang', requireAuth, async (req: AuthRequest, res) => {
    try {
      const parsed = z.object({ lang: z.enum(['ar', 'en']) }).safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid language' });
        return;
      }
      await resolveUser(req);
      const updated = await updateUserPreferredLang(req.user!.uid, parsed.data.lang);
      res.json({ user: updated });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to update language';
      res.status(500).json({ error: msg });
    }
  });

  // Projects CRUD
  app.get('/api/projects', requireAuth, async (req: AuthRequest, res) => {
    try {
      const dbUser = await resolveUser(req);
      const categoryCode =
        typeof req.query.category === 'string' && VALID_CATEGORY_CODES.has(req.query.category)
          ? req.query.category
          : undefined;
      const status =
        typeof req.query.status === 'string' &&
        ['draft', 'active', 'review', 'completed'].includes(req.query.status)
          ? req.query.status
          : undefined;
      const items = await listProjectsForUser(dbUser.id, { categoryCode, status });
      res.json({ projects: items });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to load projects';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/projects', requireAuth, async (req: AuthRequest, res) => {
    try {
      const parsed = projectSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid project payload', details: parsed.error.flatten() });
        return;
      }
      const dbUser = await resolveUser(req);
      const project = await createProjectForUser(dbUser.id, parsed.data);
      res.status(201).json({ project });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to create project';
      res.status(500).json({ error: msg });
    }
  });

  app.patch('/api/projects/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = parseIdParam(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid project ID' });
        return;
      }
      const parsed = projectUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid project update', details: parsed.error.flatten() });
        return;
      }
      const dbUser = await resolveUser(req);
      const updated = await updateProjectForUser(dbUser.id, id, parsed.data);
      if (!updated) {
        res.status(404).json({ error: 'Project not found' });
        return;
      }
      res.json({ project: updated });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to update project';
      res.status(500).json({ error: msg });
    }
  });

  app.delete('/api/projects/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = parseIdParam(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid project ID' });
        return;
      }
      const dbUser = await resolveUser(req);
      const deleted = await deleteProjectForUser(dbUser.id, id);
      if (!deleted) {
        res.status(404).json({ error: 'Project not found' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to delete project';
      res.status(500).json({ error: msg });
    }
  });

  // Studies (Research Library)
  app.get('/api/studies', requireAuth, async (req: AuthRequest, res) => {
    try {
      const dbUser = await resolveUser(req);
      const categoryCode =
        typeof req.query.category === 'string' && VALID_CATEGORY_CODES.has(req.query.category)
          ? req.query.category
          : undefined;
      const items = await listStudiesForUser(dbUser.id, categoryCode);
      res.json({ studies: items });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to load studies';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/studies', requireAuth, async (req: AuthRequest, res) => {
    try {
      const parsed = studySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid study payload', details: parsed.error.flatten() });
        return;
      }
      const dbUser = await resolveUser(req);
      if (parsed.data.projectId !== null) {
        const owns = await userOwnsProject(dbUser.id, parsed.data.projectId);
        if (!owns) {
          res.status(403).json({ error: 'Referenced project not accessible' });
          return;
        }
      }
      const study = await createStudyForUser(dbUser.id, parsed.data);
      res.status(201).json({ study });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to create study';
      res.status(500).json({ error: msg });
    }
  });

  app.delete('/api/studies/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = parseIdParam(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid study ID' });
        return;
      }
      const dbUser = await resolveUser(req);
      const deleted = await deleteStudyForUser(dbUser.id, id);
      if (!deleted) {
        res.status(404).json({ error: 'Study not found' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to delete study';
      res.status(500).json({ error: msg });
    }
  });

  // Study Comparisons
  app.get('/api/comparisons', requireAuth, async (req: AuthRequest, res) => {
    try {
      const dbUser = await resolveUser(req);
      const categoryCode =
        typeof req.query.category === 'string' && VALID_CATEGORY_CODES.has(req.query.category)
          ? req.query.category
          : undefined;
      const items = await listComparisonsForUser(dbUser.id, categoryCode);
      res.json({ comparisons: items });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to load comparisons';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/comparisons', requireAuth, async (req: AuthRequest, res) => {
    try {
      const parsed = comparisonSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid comparison payload' });
        return;
      }
      const dbUser = await resolveUser(req);
      const comparison = await createComparisonForUser(dbUser.id, {
        categoryCode: parsed.data.categoryCode,
        title: parsed.data.title,
        studyIdsJson: JSON.stringify(parsed.data.studyIds),
        criteriaJson: JSON.stringify(parsed.data.criteria),
        synthesis: parsed.data.synthesis,
      });
      res.status(201).json({ comparison });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to create comparison';
      res.status(500).json({ error: msg });
    }
  });

  app.delete('/api/comparisons/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = parseIdParam(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid comparison ID' });
        return;
      }
      const dbUser = await resolveUser(req);
      const deleted = await deleteComparisonForUser(dbUser.id, id);
      if (!deleted) {
        res.status(404).json({ error: 'Comparison not found' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to delete comparison';
      res.status(500).json({ error: msg });
    }
  });

  // Research Gaps
  app.get('/api/gaps', requireAuth, async (req: AuthRequest, res) => {
    try {
      const dbUser = await resolveUser(req);
      const categoryCode =
        typeof req.query.category === 'string' && VALID_CATEGORY_CODES.has(req.query.category)
          ? req.query.category
          : undefined;
      const items = await listGapsForUser(dbUser.id, categoryCode);
      res.json({ gaps: items });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to load gaps';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/gaps', requireAuth, async (req: AuthRequest, res) => {
    try {
      const parsed = gapSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid gap payload' });
        return;
      }
      const dbUser = await resolveUser(req);
      const gap = await createGapForUser(dbUser.id, parsed.data);
      res.status(201).json({ gap });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to create gap';
      res.status(500).json({ error: msg });
    }
  });

  app.patch('/api/gaps/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = parseIdParam(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid gap ID' });
        return;
      }
      const parsed = z
        .object({ status: z.enum(['open', 'investigating', 'addressed']) })
        .safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid gap status' });
        return;
      }
      const dbUser = await resolveUser(req);
      const gap = await updateGapStatusForUser(dbUser.id, id, parsed.data.status);
      if (!gap) {
        res.status(404).json({ error: 'Gap not found' });
        return;
      }
      res.json({ gap });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to update gap';
      res.status(500).json({ error: msg });
    }
  });

  app.delete('/api/gaps/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = parseIdParam(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid gap ID' });
        return;
      }
      const dbUser = await resolveUser(req);
      const deleted = await deleteGapForUser(dbUser.id, id);
      if (!deleted) {
        res.status(404).json({ error: 'Gap not found' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to delete gap';
      res.status(500).json({ error: msg });
    }
  });

  // Notebook Entries
  app.get('/api/notebook', requireAuth, async (req: AuthRequest, res) => {
    try {
      const dbUser = await resolveUser(req);
      const categoryCode =
        typeof req.query.category === 'string' && VALID_CATEGORY_CODES.has(req.query.category)
          ? req.query.category
          : undefined;
      const items = await listNotebookEntriesForUser(dbUser.id, categoryCode);
      res.json({ entries: items });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to load notebook';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/notebook', requireAuth, async (req: AuthRequest, res) => {
    try {
      const parsed = notebookSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid notebook entry payload' });
        return;
      }
      const dbUser = await resolveUser(req);
      if (parsed.data.projectId !== null) {
        const owns = await userOwnsProject(dbUser.id, parsed.data.projectId);
        if (!owns) {
          res.status(403).json({ error: 'Referenced project not accessible' });
          return;
        }
      }
      const entry = await createNotebookEntryForUser(dbUser.id, parsed.data);
      res.status(201).json({ entry });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to create entry';
      res.status(500).json({ error: msg });
    }
  });

  app.delete('/api/notebook/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = parseIdParam(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid entry ID' });
        return;
      }
      const dbUser = await resolveUser(req);
      const deleted = await deleteNotebookEntryForUser(dbUser.id, id);
      if (!deleted) {
        res.status(404).json({ error: 'Entry not found' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to delete entry';
      res.status(500).json({ error: msg });
    }
  });

  // Reports
  app.get('/api/reports', requireAuth, async (req: AuthRequest, res) => {
    try {
      const dbUser = await resolveUser(req);
      const categoryCode =
        typeof req.query.category === 'string' && VALID_CATEGORY_CODES.has(req.query.category)
          ? req.query.category
          : undefined;
      const items = await listReportsForUser(dbUser.id, categoryCode);
      res.json({ reports: items });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to load reports';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/reports', requireAuth, async (req: AuthRequest, res) => {
    try {
      const parsed = reportSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid report payload' });
        return;
      }
      const dbUser = await resolveUser(req);
      if (parsed.data.projectId !== null) {
        const owns = await userOwnsProject(dbUser.id, parsed.data.projectId);
        if (!owns) {
          res.status(403).json({ error: 'Referenced project not accessible' });
          return;
        }
      }
      const report = await createReportForUser(dbUser.id, parsed.data);
      res.status(201).json({ report });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to create report';
      res.status(500).json({ error: msg });
    }
  });

  app.delete('/api/reports/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = parseIdParam(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid report ID' });
        return;
      }
      const dbUser = await resolveUser(req);
      const deleted = await deleteReportForUser(dbUser.id, id);
      if (!deleted) {
        res.status(404).json({ error: 'Report not found' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to delete report';
      res.status(500).json({ error: msg });
    }
  });

  // Mount Vite middleware in development, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RASEEN server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
