import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BarChart3,
  BookOpen,
  Compass,
  FileText,
  FolderKanban,
  GitCompareArrows,
  Globe,
  LogOut,
  Menu,
  NotebookPen,
  X,
} from 'lucide-react';
import { auth, authFetch, logOut, signInWithGoogle } from './lib/firebase.ts';
import { useI18n } from './i18n/I18nContext.tsx';
import { IBDAA_CATEGORIES } from './data/categories.ts';
import type {
  CategorySummary,
  ComparisonRecord,
  GapRecord,
  NotebookEntryRecord,
  ProjectRecord,
  ReportRecord,
  StudyRecord,
  WorkspaceView,
} from './types/raseen.ts';
import { EditorialHomeView } from './components/EditorialHomeView.tsx';
import { ProjectsView } from './components/ProjectsView.tsx';
import { LibraryView } from './components/LibraryView.tsx';
import { ComparisonsView } from './components/ComparisonsView.tsx';
import { GapsView } from './components/GapsView.tsx';
import { NotebookView } from './components/NotebookView.tsx';
import { ReportsView } from './components/ReportsView.tsx';
import { AnalyticsView } from './components/AnalyticsView.tsx';
import { AuthGate } from './components/AuthGate.tsx';

function fallbackCategories(): CategorySummary[] {
  return IBDAA_CATEGORIES.map((c) => ({
    ...c,
    counts: {
      projects: 0,
      studies: 0,
      comparisons: 0,
      gaps: 0,
      notebookEntries: 0,
      reports: 0,
    },
  }));
}

const EASE = [0.22, 1, 0.36, 1] as const;

export default function App() {
  const { lang, dir, toggleLang, t } = useI18n();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const [activeView, setActiveView] = useState<WorkspaceView>('categories');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('');

  const [categories, setCategories] = useState<CategorySummary[]>(fallbackCategories);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [studies, setStudies] = useState<StudyRecord[]>([]);
  const [comparisons, setComparisons] = useState<ComparisonRecord[]>([]);
  const [gaps, setGaps] = useState<GapRecord[]>([]);
  const [notebookEntries, setNotebookEntries] = useState<NotebookEntryRecord[]>([]);
  const [reports, setReports] = useState<ReportRecord[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadCategories = useCallback(
    async (signedInUser: User | null) => {
      setCategoriesLoading(true);
      try {
        const headers: HeadersInit = {};
        if (signedInUser) {
          const token = await signedInUser.getIdToken();
          headers.Authorization = `Bearer ${token}`;
        }
        const res = await fetch('/api/categories', { headers });
        if (!res.ok) throw new Error('Failed to fetch categories');
        const data = await res.json();
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
      } catch (err) {
        console.error('Error loading categories:', err);
        setApiError(t('common.errorGeneric'));
      } finally {
        setCategoriesLoading(false);
      }
    },
    [t],
  );

  const loadWorkspaceData = useCallback(async () => {
    try {
      setApiError('');
      const [pRes, sRes, cRes, gRes, nRes, rRes] = await Promise.all([
        authFetch('/api/projects'),
        authFetch('/api/studies'),
        authFetch('/api/comparisons'),
        authFetch('/api/gaps'),
        authFetch('/api/notebook'),
        authFetch('/api/reports'),
      ]);

      if (pRes.ok) {
        const d = await pRes.json();
        setProjects(d.projects ?? []);
      }
      if (sRes.ok) {
        const d = await sRes.json();
        setStudies(d.studies ?? []);
      }
      if (cRes.ok) {
        const d = await cRes.json();
        setComparisons(d.comparisons ?? []);
      }
      if (gRes.ok) {
        const d = await gRes.json();
        setGaps(d.gaps ?? []);
      }
      if (nRes.ok) {
        const d = await nRes.json();
        setNotebookEntries(d.entries ?? []);
      }
      if (rRes.ok) {
        const d = await rRes.json();
        setReports(d.reports ?? []);
      }
    } catch (err) {
      console.error('Workspace load error:', err);
      setApiError(t('common.errorGeneric'));
    }
  }, [t]);

  useEffect(() => {
    if (!authReady) return;
    loadCategories(user);
    if (user) {
      loadWorkspaceData();
    } else {
      setProjects([]);
      setStudies([]);
      setComparisons([]);
      setGaps([]);
      setNotebookEntries([]);
      setReports([]);
    }
  }, [authReady, user, loadCategories, loadWorkspaceData]);

  const refreshAll = useCallback(async () => {
    if (user) {
      await Promise.all([loadCategories(user), loadWorkspaceData()]);
    }
  }, [user, loadCategories, loadWorkspaceData]);

  async function handleSignIn() {
    setSigningIn(true);
    setApiError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Sign-in failed:', err);
    } finally {
      setSigningIn(false);
    }
  }

  async function handleSignOut() {
    try {
      await logOut();
    } catch (err) {
      console.error('Sign-out failed:', err);
    }
  }

  async function handleLanguageToggle() {
    const nextLang = lang === 'ar' ? 'en' : 'ar';
    toggleLang();
    if (user) {
      try {
        await authFetch('/api/me/lang', {
          method: 'PATCH',
          body: JSON.stringify({ lang: nextLang }),
        });
      } catch {
        // non-blocking preference sync
      }
    }
  }

  function navigateTo(view: WorkspaceView, category?: string) {
    setActiveView(view);
    if (category !== undefined) {
      setCategoryFilter(category);
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function scrollToSection(sectionId: string) {
    setMobileMenuOpen(false);
    if (activeView !== 'categories') {
      setActiveView('categories');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 160);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // CRUD handlers
  async function createProject(data: {
    categoryCode: string;
    title: string;
    abstract: string;
    methodology: string;
    contribution: string;
    status: 'draft' | 'active' | 'review' | 'completed';
    year: number;
    keywords: string;
  }) {
    const res = await authFetch('/api/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(t('common.errorGeneric'));
    await refreshAll();
  }

  async function updateProject(id: number, data: Record<string, unknown>) {
    const res = await authFetch(`/api/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(t('common.errorGeneric'));
    await refreshAll();
  }

  async function deleteProject(id: number) {
    const res = await authFetch(`/api/projects/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(t('common.errorGeneric'));
    await refreshAll();
  }

  async function createStudy(data: Record<string, unknown>) {
    const res = await authFetch('/api/studies', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(t('common.errorGeneric'));
    await refreshAll();
  }

  async function deleteStudy(id: number) {
    const res = await authFetch(`/api/studies/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(t('common.errorGeneric'));
    await refreshAll();
  }

  async function createComparison(data: Record<string, unknown>) {
    const res = await authFetch('/api/comparisons', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(t('common.errorGeneric'));
    await refreshAll();
  }

  async function deleteComparison(id: number) {
    const res = await authFetch(`/api/comparisons/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(t('common.errorGeneric'));
    await refreshAll();
  }

  async function createGap(data: Record<string, unknown>) {
    const res = await authFetch('/api/gaps', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(t('common.errorGeneric'));
    await refreshAll();
  }

  async function updateGapStatus(id: number, status: 'open' | 'investigating' | 'addressed') {
    const res = await authFetch(`/api/gaps/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error(t('common.errorGeneric'));
    await refreshAll();
  }

  async function deleteGap(id: number) {
    const res = await authFetch(`/api/gaps/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(t('common.errorGeneric'));
    await refreshAll();
  }

  async function createNotebookEntry(data: Record<string, unknown>) {
    const res = await authFetch('/api/notebook', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(t('common.errorGeneric'));
    await refreshAll();
  }

  async function deleteNotebookEntry(id: number) {
    const res = await authFetch(`/api/notebook/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(t('common.errorGeneric'));
    await refreshAll();
  }

  async function createReport(data: Record<string, unknown>) {
    const res = await authFetch('/api/reports', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(t('common.errorGeneric'));
    await refreshAll();
  }

  async function deleteReport(id: number) {
    const res = await authFetch(`/api/reports/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(t('common.errorGeneric'));
    await refreshAll();
  }

  const requiresAuth =
    activeView !== 'categories' && activeView !== 'analytics' && !user;

  const isWorkspaceView = activeView !== 'categories';

  const workspaceTabs: Array<{ id: WorkspaceView; labelKey: string; icon: typeof FolderKanban }> = [
    { id: 'projects', labelKey: 'nav.projects', icon: FolderKanban },
    { id: 'library', labelKey: 'nav.library', icon: BookOpen },
    { id: 'comparisons', labelKey: 'nav.comparisons', icon: GitCompareArrows },
    { id: 'gaps', labelKey: 'nav.gaps', icon: Compass },
    { id: 'notebook', labelKey: 'nav.notebook', icon: NotebookPen },
    { id: 'reports', labelKey: 'nav.reports', icon: FileText },
    { id: 'analytics', labelKey: 'nav.analytics', icon: BarChart3 },
  ];

  const primaryNavLinks = [
    {
      key: 'home',
      label: t('nav.home'),
      active: activeView === 'categories',
      onClick: () => navigateTo('categories'),
    },
    {
      key: 'explore',
      label: t('nav.explore'),
      active: false,
      onClick: () => scrollToSection('explore-section'),
    },
    {
      key: 'projects',
      label: t('nav.projects'),
      active: activeView === 'projects',
      onClick: () => navigateTo('projects'),
    },
    {
      key: 'library',
      label: t('nav.library'),
      active: activeView === 'library',
      onClick: () => navigateTo('library'),
    },
    {
      key: 'gaps',
      label: t('nav.gaps'),
      active: activeView === 'gaps',
      onClick: () => navigateTo('gaps'),
    },
    {
      key: 'about',
      label: t('nav.about'),
      active: false,
      onClick: () => scrollToSection('about-section'),
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div dir={dir} className="flex min-h-screen flex-col bg-[#F7F6F2] text-[#101D35]">
        {/* Editorial Top Header */}
        <header className="sticky top-0 z-40 border-b border-[#E4E0D5] bg-[#F7F6F2]/92 backdrop-blur-md no-print">
          <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
            {/* Brand Wordmark: رصين | RASEEN */}
            <button
              type="button"
              onClick={() => navigateTo('categories')}
              className="flex items-center gap-3 text-start whitespace-nowrap shrink-0 group"
              aria-label="رصين RASEEN"
            >
              <span className="text-xl font-bold text-[#101D35] transition-colors group-hover:text-[#19365B]">
                رصين
              </span>
              <span className="h-5 w-px bg-[#B69A68]" aria-hidden="true" />
              <span
                className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#526F91]"
                dir="ltr"
              >
                RASEEN
              </span>
            </button>

            {/* Primary Navigation Links */}
            <nav
              aria-label="Primary navigation"
              className="hidden xl:flex items-center gap-7"
            >
              {primaryNavLinks.map((link) => (
                <button
                  key={link.key}
                  type="button"
                  onClick={link.onClick}
                  className={`relative py-1 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    link.active
                      ? 'text-[#101D35]'
                      : 'text-[#526F91] hover:text-[#101D35]'
                  }`}
                >
                  {link.label}
                  {link.active && (
                    <motion.span
                      layoutId="topNavUnderline"
                      className="absolute inset-x-0 bottom-[-2px] h-[1.5px] bg-[#B69A68]"
                      transition={{ duration: 0.25, ease: EASE }}
                    />
                  )}
                </button>
              ))}
            </nav>

            {/* Language & Auth Actions */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleLanguageToggle}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E0D5] bg-white/80 px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-[#19365B] transition-colors hover:border-[#B69A68] hover:text-[#101D35] whitespace-nowrap shrink-0"
              >
                <Globe className="h-3.5 w-3.5 text-[#B69A68]" strokeWidth={1.6} />
                <span dir="ltr">{lang === 'ar' ? 'EN' : 'AR'}</span>
              </button>

              {user ? (
                <div className="hidden sm:flex items-center gap-3">
                  <span className="max-w-[140px] truncate text-xs text-[#526F91]">
                    {user.displayName || user.email}
                  </span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E0D5] bg-white px-3 py-1.5 text-xs font-medium text-[#101D35] transition-colors hover:border-[#19365B] whitespace-nowrap shrink-0"
                  >
                    <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>{t('auth.signOut')}</span>
                  </button>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleSignIn}
                    disabled={signingIn}
                    className="px-3 py-1.5 text-xs font-medium text-[#19365B] transition-colors hover:text-[#101D35] whitespace-nowrap shrink-0"
                  >
                    {t('auth.signIn')}
                  </button>
                  <button
                    type="button"
                    onClick={handleSignIn}
                    disabled={signingIn}
                    className="rounded-md bg-[#101D35] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#19365B] disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    {t('auth.signUp')}
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle navigation"
                className="rounded-md p-1.5 text-[#101D35] hover:bg-[#E4E0D5]/50 xl:hidden"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Navigation Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: EASE }}
                className="overflow-hidden border-t border-[#E4E0D5] bg-white xl:hidden"
              >
                <div className="mx-auto max-w-7xl space-y-1 px-5 py-4">
                  {primaryNavLinks.map((link) => (
                    <button
                      key={link.key}
                      type="button"
                      onClick={link.onClick}
                      className={`block w-full rounded-md px-3 py-2 text-start text-sm font-medium ${
                        link.active
                          ? 'bg-[#F7F6F2] text-[#101D35]'
                          : 'text-[#526F91] hover:bg-[#F7F6F2] hover:text-[#101D35]'
                      }`}
                    >
                      {link.label}
                    </button>
                  ))}
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-[#E4E0D5] pt-3 sm:hidden">
                    {user ? (
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full rounded-md border border-[#E4E0D5] py-2 text-xs font-medium text-[#101D35]"
                      >
                        {t('auth.signOut')}
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={handleSignIn}
                          className="flex-1 rounded-md border border-[#E4E0D5] py-2 text-xs font-medium text-[#101D35]"
                        >
                          {t('auth.signIn')}
                        </button>
                        <button
                          type="button"
                          onClick={handleSignIn}
                          className="flex-1 rounded-md bg-[#101D35] py-2 text-xs font-medium text-white"
                        >
                          {t('auth.signUp')}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Workspace Secondary Horizontal Sub-Nav */}
        {isWorkspaceView && (
          <nav
            aria-label="Workspace tools"
            className="border-b border-[#E4E0D5] bg-white no-print"
          >
            <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-5 py-2.5 sm:px-8 lg:px-10">
              {workspaceTabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => navigateTo(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#101D35] text-white'
                        : 'text-[#526F91] hover:bg-[#F7F6F2] hover:text-[#101D35]'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 ${active ? 'text-[#B69A68]' : ''}`}
                      strokeWidth={1.7}
                    />
                    <span>{t(tab.labelKey)}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        {/* Main Content with Smooth Page Transitions */}
        <main className="flex-1">
          {apiError && (
            <div className="mx-auto mt-4 max-w-7xl px-5 sm:px-8 lg:px-10">
              <div className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">
                <span>{apiError}</span>
                <button
                  type="button"
                  onClick={() => setApiError('')}
                  className="text-red-700 hover:text-red-900"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: EASE }}
            >
              {activeView === 'categories' ? (
                <EditorialHomeView
                  categories={categories}
                  loading={categoriesLoading}
                  isAuthenticated={Boolean(user)}
                  onStartResearch={() =>
                    user ? navigateTo('projects') : handleSignIn()
                  }
                  onOpenView={(view, code) => navigateTo(view, code)}
                />
              ) : (
                <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-12">
                  {requiresAuth ? (
                    <AuthGate onSignIn={handleSignIn} signingIn={signingIn} />
                  ) : (
                    <>
                      {activeView === 'projects' && (
                        <ProjectsView
                          projects={projects}
                          studies={studies}
                          notebookEntries={notebookEntries}
                          reports={reports}
                          categoryFilter={categoryFilter}
                          onCategoryFilterChange={setCategoryFilter}
                          onCreateProject={createProject}
                          onUpdateProject={updateProject}
                          onDeleteProject={deleteProject}
                        />
                      )}
                      {activeView === 'library' && (
                        <LibraryView
                          studies={studies}
                          projects={projects}
                          categoryFilter={categoryFilter}
                          onCategoryFilterChange={setCategoryFilter}
                          onCreateStudy={createStudy}
                          onDeleteStudy={deleteStudy}
                        />
                      )}
                      {activeView === 'comparisons' && (
                        <ComparisonsView
                          comparisons={comparisons}
                          studies={studies}
                          categoryFilter={categoryFilter}
                          onCategoryFilterChange={setCategoryFilter}
                          onCreateComparison={createComparison}
                          onDeleteComparison={deleteComparison}
                        />
                      )}
                      {activeView === 'gaps' && (
                        <GapsView
                          gaps={gaps}
                          categoryFilter={categoryFilter}
                          onCategoryFilterChange={setCategoryFilter}
                          onCreateGap={createGap}
                          onUpdateGapStatus={updateGapStatus}
                          onDeleteGap={deleteGap}
                        />
                      )}
                      {activeView === 'notebook' && (
                        <NotebookView
                          entries={notebookEntries}
                          projects={projects}
                          categoryFilter={categoryFilter}
                          onCategoryFilterChange={setCategoryFilter}
                          onCreateEntry={createNotebookEntry}
                          onDeleteEntry={deleteNotebookEntry}
                        />
                      )}
                      {activeView === 'reports' && (
                        <ReportsView
                          reports={reports}
                          projects={projects}
                          categoryFilter={categoryFilter}
                          onCategoryFilterChange={setCategoryFilter}
                          onCreateReport={createReport}
                          onDeleteReport={deleteReport}
                        />
                      )}
                      {activeView === 'analytics' && (
                        <AnalyticsView
                          categories={categories}
                          onNavigateToCategory={(code) => navigateTo('projects', code)}
                        />
                      )}
                    </>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Minimal Luxury Editorial Footer */}
        <footer className="border-t border-[#E4E0D5] bg-[#FFFFFF] no-print">
          <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="text-lg font-bold text-[#101D35]">رصين</span>
                <span className="h-4 w-px bg-[#B69A68]" aria-hidden="true" />
                <span
                  className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#526F91]"
                  dir="ltr"
                >
                  RASEEN
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#526F91]">
                <button
                  type="button"
                  onClick={() => navigateTo('categories')}
                  className="hover:text-[#101D35]"
                >
                  {t('nav.home')}
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('projects')}
                  className="hover:text-[#101D35]"
                >
                  {t('nav.projects')}
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('library')}
                  className="hover:text-[#101D35]"
                >
                  {t('nav.library')}
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('gaps')}
                  className="hover:text-[#101D35]"
                >
                  {t('nav.gaps')}
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('analytics')}
                  className="hover:text-[#101D35]"
                >
                  {t('nav.analytics')}
                </button>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
