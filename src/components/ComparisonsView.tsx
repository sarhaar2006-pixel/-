import { useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.tsx';
import type { ComparisonRecord, StudyRecord } from '../types/raseen.ts';
import { CategorySelect } from './CategorySelect.tsx';

interface ComparisonsViewProps {
  comparisons: ComparisonRecord[];
  studies: StudyRecord[];
  categoryFilter: string;
  onCategoryFilterChange: (code: string) => void;
  onCreateComparison: (data: {
    categoryCode: string;
    title: string;
    studyIds: number[];
    synthesis: string;
  }) => Promise<void>;
  onDeleteComparison: (id: number) => Promise<void>;
}

export function ComparisonsView({
  comparisons,
  studies,
  categoryFilter,
  onCategoryFilterChange,
  onCreateComparison,
  onDeleteComparison,
}: ComparisonsViewProps) {
  const { t, categoryName } = useI18n();
  const [modalOpen, setModalOpen] = useState(false);
  const [categoryCode, setCategoryCode] = useState(categoryFilter || 'SFTD');
  const [title, setTitle] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [synthesis, setSynthesis] = useState('');
  const [saving, setSaving] = useState(false);

  const studyMap = useMemo(() => {
    const map = new Map<number, StudyRecord>();
    studies.forEach((s) => map.set(s.id, s));
    return map;
  }, [studies]);

  const filtered = useMemo(
    () =>
      comparisons.filter(
        (c) => !categoryFilter || c.categoryCode === categoryFilter,
      ),
    [comparisons, categoryFilter],
  );

  function toggleStudy(id: number) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onCreateComparison({
        categoryCode,
        title: title.trim(),
        studyIds: selectedIds,
        synthesis: synthesis.trim(),
      });
      setTitle('');
      setSelectedIds([]);
      setSynthesis('');
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#101D35]">{t('comparisons.title')}</h1>
          <p className="mt-1 text-sm text-[#526F91]">{t('comparisons.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCategoryCode(categoryFilter || 'SFTD');
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#101D35] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#19365B] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>{t('comparisons.new')}</span>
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
          <h2 className="text-base font-semibold text-[#101D35]">{t('comparisons.emptyTitle')}</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#526F91]">
            {t('comparisons.emptyBody')}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((comp) => {
            let ids: number[] = [];
            try {
              ids = JSON.parse(comp.studyIdsJson || '[]');
            } catch {
              ids = [];
            }
            const linkedStudies = ids
              .map((id) => studyMap.get(id))
              .filter((s): s is StudyRecord => Boolean(s));

            return (
              <div
                key={comp.id}
                className="overflow-hidden rounded-xl border border-[#E4E0D5] bg-white"
              >
                <div className="flex items-start justify-between gap-4 border-b border-[#E4E0D5]/70 px-5 py-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#747D89]">
                      <span className="font-mono font-semibold text-[#19365B]" dir="ltr">
                        {comp.categoryCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{categoryName(comp.categoryCode)}</span>
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-[#101D35]">{comp.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteComparison(comp.id)}
                    aria-label={t('common.delete')}
                    className="rounded p-1.5 text-[#747D89] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {linkedStudies.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-[#E4E0D5] bg-[#F7F6F2] text-xs text-[#526F91]">
                        <tr>
                          <th className="px-4 py-2.5 text-start font-medium">{t('library.fieldTitle')}</th>
                          <th className="px-4 py-2.5 text-start font-medium">{t('common.year')}</th>
                          <th className="px-4 py-2.5 text-start font-medium">{t('library.fieldMethodology')}</th>
                          <th className="px-4 py-2.5 text-start font-medium">{t('library.fieldFindings')}</th>
                          <th className="px-4 py-2.5 text-start font-medium">{t('library.fieldLimitations')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E4E0D5]/70">
                        {linkedStudies.map((s) => (
                          <tr key={s.id}>
                            <td className="px-4 py-3 font-medium text-[#101D35]">{s.title}</td>
                            <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#526F91]">
                              {s.publicationYear}
                            </td>
                            <td className="px-4 py-3 text-xs text-[#526F91]">{s.methodology || '—'}</td>
                            <td className="px-4 py-3 text-xs text-[#526F91]">{s.keyFindings || '—'}</td>
                            <td className="px-4 py-3 text-xs text-[#526F91]">{s.limitations || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {comp.synthesis && (
                  <div className="border-t border-[#E4E0D5]/70 bg-[#F7F6F2]/50 px-5 py-3.5 text-sm leading-relaxed text-[#19365B]">
                    <span className="font-semibold text-[#101D35]">
                      {t('comparisons.synthesis')}:{' '}
                    </span>
                    {comp.synthesis}
                  </div>
                )}
              </div>
            );
          })}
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
              <h2 className="text-lg font-semibold text-[#101D35]">{t('comparisons.new')}</h2>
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
                <CategorySelect value={categoryCode} onChange={setCategoryCode} required />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('comparisons.fieldTitle')} *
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
                  {t('comparisons.selectStudies')}
                </label>
                {studies.length === 0 ? (
                  <p className="rounded-lg border border-[#E4E0D5] bg-[#F7F6F2] p-3 text-xs text-[#747D89]">
                    {t('comparisons.needStudies')}
                  </p>
                ) : (
                  <div className="max-h-48 space-y-1.5 overflow-y-auto rounded-lg border border-[#E4E0D5] p-3">
                    {studies.map((s) => (
                      <label
                        key={s.id}
                        className="flex cursor-pointer items-center gap-2.5 text-xs text-[#101D35]"
                      >
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(s.id)}
                          onChange={() => toggleStudy(s.id)}
                          className="rounded border-[#D8D3C6] text-[#19365B] focus:ring-[#19365B]"
                        />
                        <span className="font-mono font-semibold text-[#19365B]">{s.categoryCode}</span>
                        <span className="truncate">{s.title}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('comparisons.synthesis')}
                </label>
                <textarea
                  rows={3}
                  value={synthesis}
                  onChange={(e) => setSynthesis(e.target.value)}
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
