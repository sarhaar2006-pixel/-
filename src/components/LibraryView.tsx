import { useMemo, useState } from 'react';
import { ExternalLink, Plus, Search, Trash2, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.tsx';
import { CATEGORY_BY_CODE } from '../data/categories.ts';
import type { ProjectRecord, StudyRecord } from '../types/raseen.ts';
import { CategorySelect } from './CategorySelect.tsx';

interface LibraryViewProps {
  studies: StudyRecord[];
  projects: ProjectRecord[];
  categoryFilter: string;
  onCategoryFilterChange: (code: string) => void;
  onCreateStudy: (data: {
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
  }) => Promise<void>;
  onDeleteStudy: (id: number) => Promise<void>;
}

export function LibraryView({
  studies,
  projects,
  categoryFilter,
  onCategoryFilterChange,
  onCreateStudy,
  onDeleteStudy,
}: LibraryViewProps) {
  const { dir, t, categoryName } = useI18n();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [categoryCode, setCategoryCode] = useState(categoryFilter || 'CHEM');
  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [authors, setAuthors] = useState('');
  const [publicationYear, setPublicationYear] = useState(2025);
  const [sourceVenue, setSourceVenue] = useState('');
  const [doiOrUrl, setDoiOrUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [methodology, setMethodology] = useState('');
  const [keyFindings, setKeyFindings] = useState('');
  const [limitations, setLimitations] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return studies.filter((s) => {
      if (categoryFilter && s.categoryCode !== categoryFilter) return false;
      if (!q) return true;
      const cat = CATEGORY_BY_CODE[s.categoryCode];
      return (
        s.title.toLowerCase().includes(q) ||
        s.authors.toLowerCase().includes(q) ||
        s.sourceVenue.toLowerCase().includes(q) ||
        s.categoryCode.toLowerCase().includes(q) ||
        cat?.nameAr.toLowerCase().includes(q) ||
        cat?.nameEn.toLowerCase().includes(q)
      );
    });
  }, [studies, categoryFilter, search]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      await onCreateStudy({
        projectId: projectId ? Number(projectId) : null,
        categoryCode,
        title: title.trim(),
        authors: authors.trim(),
        publicationYear: Number(publicationYear) || 2025,
        sourceVenue: sourceVenue.trim(),
        doiOrUrl: doiOrUrl.trim(),
        summary: summary.trim(),
        methodology: methodology.trim(),
        keyFindings: keyFindings.trim(),
        limitations: limitations.trim(),
      });
      setTitle('');
      setAuthors('');
      setSourceVenue('');
      setDoiOrUrl('');
      setSummary('');
      setMethodology('');
      setKeyFindings('');
      setLimitations('');
      setProjectId('');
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
          <h1 className="text-2xl font-semibold text-[#101D35]">{t('library.title')}</h1>
          <p className="mt-1 text-sm text-[#526F91]">{t('library.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCategoryCode(categoryFilter || 'CHEM');
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#101D35] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#19365B] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>{t('library.new')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-8">
          <Search
            className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[#747D89] ${
              dir === 'rtl' ? 'right-3.5' : 'left-3.5'
            }`}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('common.search')}
            className={`w-full rounded-lg border border-[#D8D3C6] bg-white py-2 text-sm focus:border-[#19365B] focus:outline-none ${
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
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E4E0D5] bg-white p-12 text-center">
          <h2 className="text-base font-semibold text-[#101D35]">{t('library.emptyTitle')}</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#526F91]">{t('library.emptyBody')}</p>
        </div>
      ) : (
        <div className="divide-y divide-[#E4E0D5] overflow-hidden rounded-xl border border-[#E4E0D5] bg-white">
          {filtered.map((study) => (
            <div key={study.id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#747D89]">
                    <span className="font-mono font-semibold text-[#19365B]" dir="ltr">
                      {study.categoryCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{categoryName(study.categoryCode)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{study.publicationYear}</span>
                    {study.sourceVenue && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{study.sourceVenue}</span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-base font-semibold text-[#101D35]">{study.title}</h3>
                  {study.authors && (
                    <p className="mt-0.5 text-xs text-[#747D89]">{study.authors}</p>
                  )}
                  {study.summary && (
                    <p className="mt-2 text-sm leading-relaxed text-[#19365B]">{study.summary}</p>
                  )}
                  {(study.methodology || study.keyFindings) && (
                    <div className="mt-3 grid grid-cols-1 gap-3 border-t border-[#E4E0D5]/70 pt-3 text-xs sm:grid-cols-2">
                      {study.methodology && (
                        <div>
                          <span className="font-semibold text-[#526F91]">
                            {t('library.fieldMethodology')}:{' '}
                          </span>
                          <span className="text-[#19365B]">{study.methodology}</span>
                        </div>
                      )}
                      {study.keyFindings && (
                        <div>
                          <span className="font-semibold text-[#526F91]">
                            {t('library.fieldFindings')}:{' '}
                          </span>
                          <span className="text-[#19365B]">{study.keyFindings}</span>
                        </div>
                      )}
                    </div>
                  )}
                  {study.doiOrUrl && (study.doiOrUrl.startsWith('http://') || study.doiOrUrl.startsWith('https://')) && (
                    <a
                      href={study.doiOrUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-[#19365B] hover:underline"
                    >
                      <span>{study.doiOrUrl}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteStudy(study.id)}
                  aria-label={t('common.delete')}
                  className="rounded p-1.5 text-[#747D89] hover:bg-red-50 hover:text-red-700 shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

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
              <h2 className="text-lg font-semibold text-[#101D35]">{t('library.new')}</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-md p-1.5 text-[#747D89] hover:bg-[#F7F6F2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                    {t('common.category')} *
                  </label>
                  <CategorySelect value={categoryCode} onChange={setCategoryCode} required />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                    {t('common.project')}
                  </label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full rounded-lg border border-[#D8D3C6] bg-white px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                  >
                    <option value="">{t('common.noProjectLink')}</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.categoryCode})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('library.fieldTitle')} *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                    {t('library.fieldAuthors')}
                  </label>
                  <input
                    type="text"
                    value={authors}
                    onChange={(e) => setAuthors(e.target.value)}
                    className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                    {t('common.year')}
                  </label>
                  <input
                    type="number"
                    min={1900}
                    max={2100}
                    value={publicationYear}
                    onChange={(e) => setPublicationYear(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 font-mono text-sm tabular-nums focus:border-[#19365B] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                    {t('library.fieldVenue')}
                  </label>
                  <input
                    type="text"
                    value={sourceVenue}
                    onChange={(e) => setSourceVenue(e.target.value)}
                    className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                    {t('library.fieldDoi')}
                  </label>
                  <input
                    type="text"
                    value={doiOrUrl}
                    onChange={(e) => setDoiOrUrl(e.target.value)}
                    placeholder="https://... or 10.xxxx/..."
                    dir="ltr"
                    className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('library.fieldSummary')}
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                    {t('library.fieldMethodology')}
                  </label>
                  <textarea
                    rows={2}
                    value={methodology}
                    onChange={(e) => setMethodology(e.target.value)}
                    className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                    {t('library.fieldFindings')}
                  </label>
                  <textarea
                    rows={2}
                    value={keyFindings}
                    onChange={(e) => setKeyFindings(e.target.value)}
                    className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('library.fieldLimitations')}
                </label>
                <textarea
                  rows={2}
                  value={limitations}
                  onChange={(e) => setLimitations(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                />
              </div>
              {formError && <p className="text-xs text-red-700">{formError}</p>}
            </div>
            <div className="mt-6 flex justify-end gap-2 border-t border-[#E4E0D5]/70 pt-4">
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
