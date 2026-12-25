import { useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.tsx';
import type { GapRecord } from '../types/raseen.ts';
import { CategorySelect } from './CategorySelect.tsx';

interface GapsViewProps {
  gaps: GapRecord[];
  categoryFilter: string;
  onCategoryFilterChange: (code: string) => void;
  onCreateGap: (data: {
    categoryCode: string;
    title: string;
    description: string;
    evidenceSummary: string;
    severity: 'emerging' | 'moderate' | 'critical';
    status: 'open' | 'investigating' | 'addressed';
  }) => Promise<void>;
  onUpdateGapStatus: (
    id: number,
    status: 'open' | 'investigating' | 'addressed',
  ) => Promise<void>;
  onDeleteGap: (id: number) => Promise<void>;
}

export function GapsView({
  gaps,
  categoryFilter,
  onCategoryFilterChange,
  onCreateGap,
  onUpdateGapStatus,
  onDeleteGap,
}: GapsViewProps) {
  const { t, categoryName } = useI18n();
  const [modalOpen, setModalOpen] = useState(false);
  const [categoryCode, setCategoryCode] = useState(categoryFilter || 'BMED');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [evidenceSummary, setEvidenceSummary] = useState('');
  const [severity, setSeverity] = useState<GapRecord['severity']>('moderate');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(
    () => gaps.filter((g) => !categoryFilter || g.categoryCode === categoryFilter),
    [gaps, categoryFilter],
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onCreateGap({
        categoryCode,
        title: title.trim(),
        description: description.trim(),
        evidenceSummary: evidenceSummary.trim(),
        severity,
        status: 'open',
      });
      setTitle('');
      setDescription('');
      setEvidenceSummary('');
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#101D35]">{t('gaps.title')}</h1>
          <p className="mt-1 text-sm text-[#526F91]">{t('gaps.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCategoryCode(categoryFilter || 'BMED');
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#101D35] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#19365B] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>{t('gaps.new')}</span>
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
          <h2 className="text-base font-semibold text-[#101D35]">{t('gaps.emptyTitle')}</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#526F91]">{t('gaps.emptyBody')}</p>
        </div>
      ) : (
        <div className="divide-y divide-[#E4E0D5] overflow-hidden rounded-xl border border-[#E4E0D5] bg-white">
          {filtered.map((gap) => (
            <div key={gap.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#747D89]">
                  <span className="font-mono font-semibold text-[#19365B]" dir="ltr">
                    {gap.categoryCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{categoryName(gap.categoryCode)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t(`severity.${gap.severity}`)}</span>
                </div>
                <h3 className="mt-1.5 text-base font-semibold text-[#101D35]">{gap.title}</h3>
                {gap.description && (
                  <p className="mt-1.5 text-sm leading-relaxed text-[#19365B]">{gap.description}</p>
                )}
                {gap.evidenceSummary && (
                  <p className="mt-2 text-xs text-[#747D89]">
                    <span className="font-medium text-[#19365B]">{t('gaps.fieldEvidence')}: </span>
                    {gap.evidenceSummary}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <select
                  value={gap.status}
                  onChange={(e) =>
                    onUpdateGapStatus(gap.id, e.target.value as GapRecord['status'])
                  }
                  aria-label={t('common.status')}
                  className="rounded-lg border border-[#D8D3C6] bg-white px-2.5 py-1.5 text-xs text-[#101D35] focus:border-[#19365B] focus:outline-none"
                >
                  <option value="open">{t('gapStatus.open')}</option>
                  <option value="investigating">{t('gapStatus.investigating')}</option>
                  <option value="addressed">{t('gapStatus.addressed')}</option>
                </select>
                <button
                  type="button"
                  onClick={() => onDeleteGap(gap.id)}
                  aria-label={t('common.delete')}
                  className="rounded p-1.5 text-[#747D89] hover:bg-red-50 hover:text-red-700"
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
            className="w-full max-w-xl rounded-xl border border-[#E4E0D5] bg-white p-6"
          >
            <div className="flex items-center justify-between border-b border-[#E4E0D5]/70 pb-4">
              <h2 className="text-lg font-semibold text-[#101D35]">{t('gaps.new')}</h2>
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
                    {t('gaps.fieldSeverity')}
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as GapRecord['severity'])}
                    className="w-full rounded-lg border border-[#D8D3C6] bg-white px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                  >
                    <option value="emerging">{t('severity.emerging')}</option>
                    <option value="moderate">{t('severity.moderate')}</option>
                    <option value="critical">{t('severity.critical')}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('gaps.fieldTitle')} *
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
                  {t('gaps.fieldDescription')}
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D3C6] px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('gaps.fieldEvidence')}
                </label>
                <textarea
                  rows={2}
                  value={evidenceSummary}
                  onChange={(e) => setEvidenceSummary(e.target.value)}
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
