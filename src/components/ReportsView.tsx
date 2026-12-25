import { useMemo, useState } from 'react';
import { Download, Plus, Printer, Trash2, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.tsx';
import type { ProjectRecord, ReportRecord } from '../types/raseen.ts';
import { CategorySelect } from './CategorySelect.tsx';

interface ReportsViewProps {
  reports: ReportRecord[];
  projects: ProjectRecord[];
  categoryFilter: string;
  onCategoryFilterChange: (code: string) => void;
  onCreateReport: (data: {
    projectId: number | null;
    categoryCode: string;
    title: string;
    reportType: 'literature_review' | 'progress' | 'methodology' | 'final';
    content: string;
  }) => Promise<void>;
  onDeleteReport: (id: number) => Promise<void>;
}

export function ReportsView({
  reports,
  projects,
  categoryFilter,
  onCategoryFilterChange,
  onCreateReport,
  onDeleteReport,
}: ReportsViewProps) {
  const { t, categoryName } = useI18n();
  const [modalOpen, setModalOpen] = useState(false);
  const [activeReport, setActiveReport] = useState<ReportRecord | null>(null);
  const [categoryCode, setCategoryCode] = useState(categoryFilter || 'SFTD');
  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [reportType, setReportType] = useState<ReportRecord['reportType']>('progress');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(
    () => reports.filter((r) => !categoryFilter || r.categoryCode === categoryFilter),
    [reports, categoryFilter],
  );

  function exportMarkdown(report: ReportRecord) {
    const md = `# ${report.title}\n\n- Category: ${categoryName(report.categoryCode)} (${report.categoryCode})\n- Type: ${t(`reportType.${report.reportType}`)}\n\n---\n\n${report.content}\n`;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RASEEN-${report.categoryCode}-${report.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onCreateReport({
        projectId: projectId ? Number(projectId) : null,
        categoryCode,
        title: title.trim(),
        reportType,
        content: content.trim(),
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
          <h1 className="text-2xl font-semibold text-[#101D35]">{t('reports.title')}</h1>
          <p className="mt-1 text-sm text-[#526F91]">{t('reports.subtitle')}</p>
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
          <span>{t('reports.new')}</span>
        </button>
      </div>

      <div className="max-w-xs no-print">
        <CategorySelect
          value={categoryFilter}
          onChange={onCategoryFilterChange}
          includeAll
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E4E0D5] bg-white p-12 text-center">
          <h2 className="text-base font-semibold text-[#101D35]">{t('reports.emptyTitle')}</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#526F91]">
            {t('reports.emptyBody')}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E4E0D5] overflow-hidden rounded-xl border border-[#E4E0D5] bg-white">
          {filtered.map((report) => (
            <div
              key={report.id}
              className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#747D89]">
                  <span className="font-mono font-semibold text-[#19365B]" dir="ltr">
                    {report.categoryCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{categoryName(report.categoryCode)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t(`reportType.${report.reportType}`)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveReport(report)}
                  className="mt-1.5 text-start text-base font-semibold text-[#101D35] hover:text-[#19365B]"
                >
                  {report.title}
                </button>
              </div>
              <div className="flex items-center gap-3 shrink-0 no-print">
                <button
                  type="button"
                  onClick={() => exportMarkdown(report)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#526F91] hover:text-[#101D35]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{t('common.exportMd')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveReport(report)}
                  className="text-xs font-medium text-[#19365B] hover:text-[#B69A68]"
                >
                  {t('common.view')}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteReport(report.id)}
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

      {activeReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101D35]/45 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveReport(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#E4E0D5] bg-white p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E4E0D5] pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#747D89]">
                  <span className="font-mono font-semibold text-[#19365B]" dir="ltr">
                    {activeReport.categoryCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{categoryName(activeReport.categoryCode)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t(`reportType.${activeReport.reportType}`)}</span>
                </div>
                <h2 className="mt-1.5 text-xl font-semibold text-[#101D35]">
                  {activeReport.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveReport(null)}
                className="rounded-md p-1.5 text-[#747D89] hover:bg-[#F7F6F2] no-print"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 whitespace-pre-wrap text-sm leading-loose text-[#101D35]">
              {activeReport.content}
            </div>

            <div className="mt-8 flex items-center justify-end gap-2 border-t border-[#E4E0D5] pt-4 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D3C6] bg-white px-4 py-2 text-xs font-medium text-[#101D35] hover:bg-[#F7F6F2]"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>{t('common.print')}</span>
              </button>
              <button
                type="button"
                onClick={() => exportMarkdown(activeReport)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#101D35] px-4 py-2 text-xs font-medium text-white hover:bg-[#19365B]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t('common.exportMd')}</span>
              </button>
            </div>
          </div>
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
            className="w-full max-w-2xl rounded-xl border border-[#E4E0D5] bg-white p-6"
          >
            <div className="flex items-center justify-between border-b border-[#E4E0D5]/70 pb-4">
              <h2 className="text-lg font-semibold text-[#101D35]">{t('reports.new')}</h2>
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
                    {t('reports.fieldType')}
                  </label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value as ReportRecord['reportType'])}
                    className="w-full rounded-lg border border-[#D8D3C6] bg-white px-3 py-2 text-sm focus:border-[#19365B] focus:outline-none"
                  >
                    <option value="literature_review">{t('reportType.literature_review')}</option>
                    <option value="progress">{t('reportType.progress')}</option>
                    <option value="methodology">{t('reportType.methodology')}</option>
                    <option value="final">{t('reportType.final')}</option>
                  </select>
                </div>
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
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#19365B]">
                  {t('reports.fieldTitle')} *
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
                  {t('reports.fieldContent')} *
                </label>
                <textarea
                  rows={8}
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
