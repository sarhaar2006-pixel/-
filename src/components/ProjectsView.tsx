import { useMemo, useState } from 'react';
import { Info, Plus, Search, Trash2, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.tsx';
import type {
  NotebookEntryRecord,
  ProjectRecord,
  ReportRecord,
  StudyRecord,
} from '../types/raseen.ts';
import { CATEGORY_BY_CODE } from '../data/categories.ts';
import { CategorySelect } from './CategorySelect.tsx';

interface ProjectsViewProps {
  projects: ProjectRecord[];
  studies: StudyRecord[];
  notebookEntries: NotebookEntryRecord[];
  reports: ReportRecord[];
  categoryFilter: string;
  onCategoryFilterChange: (code: string) => void;
  onCreateProject: (data: {
    categoryCode: string;
    title: string;
    abstract: string;
    methodology: string;
    contribution: string;
    status: 'draft' | 'active' | 'review' | 'completed';
    year: number;
    keywords: string;
  }) => Promise<void>;
  onUpdateProject: (
    id: number,
    data: Partial<{
      categoryCode: string;
      title: string;
      abstract: string;
      methodology: string;
      contribution: string;
      status: 'draft' | 'active' | 'review' | 'completed';
      year: number;
      keywords: string;
    }>,
  ) => Promise<void>;
  onDeleteProject: (id: number) => Promise<void>;
}

const STATUS_OPTIONS: Array<ProjectRecord['status']> = [
  'draft',
  'active',
  'review',
  'completed',
];

export function ProjectsView({
  projects,
  studies,
  notebookEntries,
  reports,
  categoryFilter,
  onCategoryFilterChange,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
}: ProjectsViewProps) {
  const { dir, t, categoryName } = useI18n();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectRecord | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const [formCategory, setFormCategory] = useState(categoryFilter || 'SFTD');
  const [formTitle, setFormTitle] = useState('');
  const [formAbstract, setFormAbstract] = useState('');
  const [formMethodology, setFormMethodology] = useState('');
  const [formContribution, setFormContribution] = useState('');
  const [formStatus, setFormStatus] = useState<ProjectRecord['status']>('active');
  const [formYear, setFormYear] = useState(2026);
  const [formKeywords, setFormKeywords] = useState('');
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (categoryFilter && p.categoryCode !== categoryFilter) return false;
      if (statusFilter && p.status !== statusFilter) return false;
      if (!q) return true;
      const cat = CATEGORY_BY_CODE[p.categoryCode];
      return (
        p.title.toLowerCase().includes(q) ||
        p.abstract.toLowerCase().includes(q) ||
        p.keywords.toLowerCase().includes(q) ||
        p.categoryCode.toLowerCase().includes(q) ||
        cat?.nameAr.toLowerCase().includes(q) ||
        cat?.nameEn.toLowerCase().includes(q)
      );
    });
  }, [projects, categoryFilter, statusFilter, search]);

  function openCreate() {
    setEditing(null);
    setFormCategory(categoryFilter || 'SFTD');
    setFormTitle('');
    setFormAbstract('');
    setFormMethodology('');
    setFormContribution('');
    setFormStatus('active');
    setFormYear(2026);
    setFormKeywords('');
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(project: ProjectRecord) {
    setEditing(project);
    setFormCategory(project.categoryCode);
    setFormTitle(project.title);
    setFormAbstract(project.abstract);
    setFormMethodology(project.methodology);
    setFormContribution(project.contribution);
    setFormStatus(project.status);
    setFormYear(project.year);
    setFormKeywords(project.keywords);
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formTitle.trim() || !formCategory) {
      setFormError(t('common.errorGeneric'));
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        categoryCode: formCategory,
        title: formTitle.trim(),
        abstract: formAbstract.trim(),
        methodology: formMethodology.trim(),
        contribution: formContribution.trim(),
        status: formStatus,
        year: Number(formYear) || 2026,
        keywords: formKeywords.trim(),
      };
      if (editing) {
        await onUpdateProject(editing.id, payload);
        if (selectedProject?.id === editing.id) {
          setSelectedProject({
            ...editing,
            ...payload,
            categoryCode: payload.categoryCode as ProjectRecord['categoryCode'],
          });
        }
      } else {
        await onCreateProject(payload);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t('common.errorGeneric'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#101D35]">{t('projects.title')}</h1>
          <p className="mt-1 text-sm text-[#526F91]">{t('projects.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#101D35] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#19365B] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>{t('projects.new')}</span>
        </button>
      </div>

      {/* Combined Filters */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search
            className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[#747D89] ${
              dir === 'rtl' ? 'right-3.5' : 'left-3.5'
            }`}
            strokeWidth={1.75}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('projects.searchPlaceholder')}
            className={`w-full rounded-lg border border-[#D8D3C6] bg-white py-2 text-sm text-[#101D35] placeholder:text-[#747D89] focus:border-[#19365B] focus:outline-none focus:ring-2 focus:ring-[#19365B]/10 ${
              dir === 'rtl' ? 'pr-10 pl-3' : 'pl-10 pr-3'
            }`}
          />
        </div>
        <div className="md:col-span-4">
          <CategorySelect
            value={categoryFilter}
            onChange={onCategoryFilterChange}
            includeAll
          />
        </div>
        <div className="md:col-span-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label={t('common.status')}
            className="w-full rounded-lg border border-[#D8D3C6] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#19365B] focus:outline-none"
          >
            <option value="">{t('common.status')}</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {t(`status.${s}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E4E0D5] bg-white p-12 text-center">
          <h2 className="text-base font-semibold text-[#101D35]">{t('projects.emptyTitle')}</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#526F91]">{t('projects.emptyBody')}</p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#101D35] px-4 py-2 text-sm font-medium text-white hover:bg-[#19365B]"
          >
            <Plus className="h-4 w-4" />
            <span>{t('projects.new')}</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E4E0D5] overflow-hidden rounded-xl border border-[#E4E0D5] bg-white">
          {filtered.map((project) => (
            <div
              key={project.id}
              className="flex flex-col gap-3 p-5 transition-colors hover:bg-[#F7F6F2]/70 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#747D89]">
                  <span className="font-mono font-semibold text-[#19365B]" dir="ltr">
                    {project.categoryCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{categoryName(project.categoryCode)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t(`status.${project.status}`)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{project.year}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="mt-1.5 text-start text-base font-semibold text-[#101D35] hover:text-[#19365B] transition-colors"
                >
                  {project.title}
                </button>
                {project.abstract && (
                  <p className="mt-1.5 line-clamp-2 text-sm text-[#526F91]">{project.abstract}</p>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="text-xs font-medium text-[#19365B] hover:text-[#B69A68] whitespace-nowrap"
                >
                  {t('common.view')}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(project)}
                  className="text-xs font-medium text-[#526F91] hover:text-[#101D35] whitespace-nowrap"
                >
                  {t('common.edit')}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteProject(project.id)}
                  aria-label={t('common.delete')}
                  className="rounded p-1 text-[#747D89] hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101D35]/45 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#E4E0D5] bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E4E0D5]/70 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#747D89]">
                  <span className="font-mono font-semibold text-[#19365B]" dir="ltr">
                    {selectedProject.categoryCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{categoryName(selectedProject.categoryCode)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t(`status.${selectedProject.status}`)}</span>
                </div>
                <h2 className="mt-1.5 text-xl font-semibold text-[#101D35]">
                  {selectedProject.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="rounded-md p-1.5 text-[#747D89] hover:bg-[#F7F6F2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-sm">
              {selectedProject.abstract && (
                <div>
                  <h3 className="text-xs font-semibold text-[#747D89]">
                    {t('projects.fieldAbstract')}
                  </h3>
                  <p className="mt-1 leading-relaxed text-[#101D35] whitespace-pre-wrap">
                    {selectedProject.abstract}
                  </p>
                </div>
              )}
              {selectedProject.methodology && (
                <div>
                  <h3 className="text-xs font-semibold text-[#747D89]">
                    {t('projects.fieldMethodology')}
                  </h3>
                  <p className="mt-1 leading-relaxed text-[#101D35] whitespace-pre-wrap">
                    {selectedProject.methodology}
                  </p>
                </div>
              )}
              {selectedProject.contribution && (
                <div>
                  <h3 className="text-xs font-semibold text-[#747D89]">
                    {t('projects.fieldContribution')}
                  </h3>
                  <p className="mt-1 leading-relaxed text-[#101D35] whitespace-pre-wrap">
                    {selectedProject.contribution}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-[#E4E0D5] bg-[#E4E0D5] text-center">
                <div className="bg-[#F7F6F2] py-3">
                  <div className="font-mono text-lg font-semibold text-[#101D35] tabular-nums">
                    {studies.filter((s) => s.projectId === selectedProject.id).length}
                  </div>
                  <div className="text-xs text-[#747D89]">{t('projects.linkedStudies')}</div>
                </div>
                <div className="bg-[#F7F6F2] py-3">
                  <div className="font-mono text-lg font-semibold text-[#101D35] tabular-nums">
                    {notebookEntries.filter((n) => n.projectId === selectedProject.id).length}
                  </div>
                  <div className="text-xs text-[#747D89]">{t('projects.linkedNotebook')}</div>
                </div>
                <div className="bg-[#F7F6F2] py-3">
                  <div className="font-mono text-lg font-semibold text-[#101D35] tabular-nums">
                    {reports.filter((r) => r.projectId === selectedProject.id).length}
                  </div>
                  <div className="text-xs text-[#747D89]">{t('projects.linkedReports')}</div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-[#E4E0D5]/70 pt-4">
              <button
                type="button"
                onClick={() => {
                  const p = selectedProject;
                  setSelectedProject(null);
                  openEdit(p);
                }}
                className="rounded-lg border border-[#D8D3C6] bg-white px-4 py-2 text-xs font-medium text-[#101D35] hover:bg-[#F7F6F2]"
              >
                {t('common.edit')}
              </button>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="rounded-lg bg-[#101D35] px-4 py-2 text-xs font-medium text-white hover:bg-[#19365B]"
              >
                {t('common.close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101D35]/45 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#E4E0D5] bg-white p-6"
          >
            <div className="flex items-center justify-between border-b border-[#E4E0D5]/70 pb-4">
              <h2 className="text-lg font-semibold text-[#101D35]">
                {editing ? t('common.edit') : t('projects.new')}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-md p-1.5 text-[#747D89] hover:bg-[#F7F6F2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('common.category')} *
                </label>
                <CategorySelect
                  value={formCategory}
                  onChange={setFormCategory}
                  required
                />
              </div>

              {/* Architectural readiness notice — NO fake classifier */}
              <div className="flex items-start gap-2.5 rounded-lg border border-[#E4E0D5] bg-[#F7F6F2] p-3.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#747D89]" strokeWidth={1.75} />
                <div className="text-xs leading-relaxed text-[#526F91]">
                  <div className="font-medium text-[#101D35]">
                    {t('projects.classifierNoticeTitle')}
                  </div>
                  <p className="mt-0.5">{t('projects.classifierNoticeBody')}</p>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('projects.fieldTitle')} *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none focus:ring-2 focus:ring-[#19365B]/10"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                    {t('common.status')}
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as ProjectRecord['status'])}
                    className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {t(`status.${s}`)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                    {t('common.year')}
                  </label>
                  <input
                    type="number"
                    min={2000}
                    max={2100}
                    value={formYear}
                    onChange={(e) => setFormYear(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 font-mono text-sm tabular-nums focus:border-[#19365B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('projects.fieldAbstract')}
                </label>
                <textarea
                  rows={3}
                  value={formAbstract}
                  onChange={(e) => setFormAbstract(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('projects.fieldMethodology')}
                </label>
                <textarea
                  rows={2}
                  value={formMethodology}
                  onChange={(e) => setFormMethodology(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('projects.fieldContribution')}
                </label>
                <textarea
                  rows={2}
                  value={formContribution}
                  onChange={(e) => setFormContribution(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('projects.fieldKeywords')}
                </label>
                <input
                  type="text"
                  value={formKeywords}
                  onChange={(e) => setFormKeywords(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                />
              </div>

              {formError && <p className="text-xs text-red-700">{formError}</p>}
            </div>

            <div className="mt-6 flex justify-end gap-2.5 border-t border-[#E4E0D5]/70 pt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-[#D8D3C6] bg-white px-4 py-2 text-xs font-medium text-[#19365B] hover:bg-[#F7F6F2]"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#101D35] px-4 py-2 text-xs font-medium text-white hover:bg-[#19365B] disabled:opacity-60"
              >
                {t('common.save')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
