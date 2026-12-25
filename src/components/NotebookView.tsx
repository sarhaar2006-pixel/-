import { useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.tsx';
import type { NotebookEntryRecord, ProjectRecord } from '../types/raseen.ts';
import { CategorySelect } from './CategorySelect.tsx';

interface NotebookViewProps {
  entries: NotebookEntryRecord[];
  projects: ProjectRecord[];
  categoryFilter: string;
  onCategoryFilterChange: (code: string) => void;
  onCreateEntry: (data: {
    projectId: number | null;
    categoryCode: string;
    title: string;
    content: string;
    entryType: 'observation' | 'experiment' | 'reading' | 'milestone';
    entryDate: string;
  }) => Promise<void>;
  onDeleteEntry: (id: number) => Promise<void>;
}

export function NotebookView({
  entries,
  projects,
  categoryFilter,
  onCategoryFilterChange,
  onCreateEntry,
  onDeleteEntry,
}: NotebookViewProps) {
  const { t, categoryName } = useI18n();
  const [modalOpen, setModalOpen] = useState(false);
  const [categoryCode, setCategoryCode] = useState(categoryFilter || 'PHYS');
  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [entryType, setEntryType] = useState<NotebookEntryRecord['entryType']>('observation');
  const [entryDate, setEntryDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(
    () => entries.filter((e) => !categoryFilter || e.categoryCode === categoryFilter),
    [entries, categoryFilter],
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onCreateEntry({
        projectId: projectId ? Number(projectId) : null,
        categoryCode,
        title: title.trim(),
        content: content.trim(),
        entryType,
        entryDate,
      });
      setTitle('');
      setContent('');
      setProjectId('');
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#101D35]">{t('notebook.title')}</h1>
          <p className="mt-1 text-sm text-[#526F91]">{t('notebook.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCategoryCode(categoryFilter || 'PHYS');
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#101D35] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#19365B] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>{t('notebook.new')}</span>
        </button>
      </div>

      <div className="max-w-xs">
        <CategorySelect
          value={categoryFilter}
          onChange={onCategoryFilterChange}
          includeAll
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E4E0D5] bg-white p-12 text-center">
          <h2 className="text-base font-semibold text-[#101D35]">{t('notebook.emptyTitle')}</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#526F91]">
            {t('notebook.emptyBody')}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E4E0D5] overflow-hidden rounded-xl border border-[#E4E0D5] bg-white">
          {filtered.map((entry) => (
            <article key={entry.id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#747D89]">
                    <span className="font-mono tabular-nums text-[#526F91]">{entry.entryDate}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono font-semibold text-[#19365B]" dir="ltr">
                      {entry.categoryCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{categoryName(entry.categoryCode)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t(`entryType.${entry.entryType}`)}</span>
                  </div>
                  <h3 className="mt-1.5 text-base font-semibold text-[#101D35]">{entry.title}</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#19365B]">
                    {entry.content}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteEntry(entry.id)}
                  aria-label={t('common.delete')}
                  className="rounded p-1.5 text-[#747D89] hover:bg-red-50 hover:text-red-700 shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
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
            className="w-full max-w-xl rounded-xl border border-[#E4E0D5] bg-white p-6"
          >
            <div className="flex items-center justify-between border-b border-[#E4E0D5]/70 pb-4">
              <h2 className="text-lg font-semibold text-[#101D35]">{t('notebook.new')}</h2>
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                    {t('notebook.fieldType')}
                  </label>
                  <select
                    value={entryType}
                    onChange={(e) =>
                      setEntryType(e.target.value as NotebookEntryRecord['entryType'])
                    }
                    className="w-full rounded-lg border border-[#D8D3C6] bg-white px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                  >
                    <option value="observation">{t('entryType.observation')}</option>
                    <option value="experiment">{t('entryType.experiment')}</option>
                    <option value="reading">{t('entryType.reading')}</option>
                    <option value="milestone">{t('entryType.milestone')}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                    {t('notebook.fieldDate')}
                  </label>
                  <input
                    type="date"
                    required
                    value={entryDate}
                    onChange={(e) => setEntryDate(e.target.value)}
                    className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 font-mono text-sm focus:border-[#19365B] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('notebook.fieldTitle')} *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('notebook.fieldContent')} *
                </label>
                <textarea
                  rows={5}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                />
              </div>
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
