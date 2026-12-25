import { useMemo } from 'react';
import { useI18n } from '../i18n/I18nContext.tsx';
import type { CategoryDomainGroup } from '../data/categories.ts';
import type { CategorySummary } from '../types/raseen.ts';

interface AnalyticsViewProps {
  categories: CategorySummary[];
  onNavigateToCategory: (code: string) => void;
}

const GROUPS: CategoryDomainGroup[] = [
  'life',
  'physical',
  'engineering',
  'computing',
  'social',
];

export function AnalyticsView({
  categories,
  onNavigateToCategory,
}: AnalyticsViewProps) {
  const { t, categoryName } = useI18n();

  const summary = useMemo(() => {
    let projects = 0;
    let studies = 0;
    let comparisons = 0;
    let gaps = 0;
    let notebook = 0;
    let reports = 0;
    let maxRowTotal = 0;

    const groupTotals = new Map<CategoryDomainGroup, number>();
    GROUPS.forEach((g) => groupTotals.set(g, 0));

    for (const c of categories) {
      projects += c.counts.projects;
      studies += c.counts.studies;
      comparisons += c.counts.comparisons;
      gaps += c.counts.gaps;
      notebook += c.counts.notebookEntries;
      reports += c.counts.reports;

      const rowSum =
        c.counts.projects +
        c.counts.studies +
        c.counts.comparisons +
        c.counts.gaps +
        c.counts.notebookEntries +
        c.counts.reports;
      if (rowSum > maxRowTotal) maxRowTotal = rowSum;

      groupTotals.set(
        c.domainGroup,
        (groupTotals.get(c.domainGroup) ?? 0) + rowSum,
      );
    }

    const grandTotal = projects + studies + comparisons + gaps + notebook + reports;
    const maxGroup = Math.max(1, ...Array.from(groupTotals.values()));

    return {
      projects,
      studies,
      comparisons,
      gaps,
      notebook,
      reports,
      grandTotal,
      maxRowTotal: Math.max(1, maxRowTotal),
      groupTotals,
      maxGroup,
    };
  }, [categories]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-[#101D35]">{t('analytics.title')}</h1>
        <p className="mt-1 text-sm text-[#526F91]">{t('analytics.subtitle')}</p>
      </div>

      {/* Live Totals Strip */}
      <section className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#E4E0D5] bg-[#E4E0D5] sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: t('analytics.projects'), value: summary.projects },
          { label: t('analytics.studies'), value: summary.studies },
          { label: t('analytics.comparisons'), value: summary.comparisons },
          { label: t('analytics.gaps'), value: summary.gaps },
          { label: t('analytics.notebook'), value: summary.notebook },
          { label: t('analytics.reports'), value: summary.reports },
        ].map((metric) => (
          <div key={metric.label} className="bg-white px-4 py-4">
            <div className="text-xs text-[#747D89]">{metric.label}</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#101D35] tabular-nums">
              {metric.value}
            </div>
          </div>
        ))}
      </section>

      {summary.grandTotal === 0 && (
        <div className="rounded-lg border border-[#E4E0D5] bg-white px-4 py-3 text-sm text-[#526F91]">
          {t('analytics.noDataYet')}
        </div>
      )}

      {/* Domain Groups Breakdown */}
      <section className="rounded-xl border border-[#E4E0D5] bg-white p-6">
        <h2 className="text-base font-semibold text-[#101D35]">{t('analytics.byGroup')}</h2>
        <div className="mt-5 space-y-4">
          {GROUPS.map((g) => {
            const val = summary.groupTotals.get(g) ?? 0;
            const pct = summary.grandTotal > 0 ? (val / summary.maxGroup) * 100 : 0;
            return (
              <div key={g} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#101D35]">{t(`group.${g}`)}</span>
                  <span className="font-mono tabular-nums text-[#526F91]">{val}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#101D35] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Full 22-Category Table */}
      <section className="overflow-hidden rounded-xl border border-[#E4E0D5] bg-white">
        <div className="border-b border-[#E4E0D5] px-6 py-4">
          <h2 className="text-base font-semibold text-[#101D35]">{t('analytics.byCategory')}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-[#E4E0D5] bg-[#F7F6F2] text-xs text-[#526F91]">
              <tr>
                <th className="px-4 py-3 text-start font-medium">#</th>
                <th className="px-4 py-3 text-start font-medium">{t('common.category')}</th>
                <th className="px-4 py-3 text-start font-medium">Code</th>
                <th className="px-4 py-3 text-end font-medium">{t('analytics.projects')}</th>
                <th className="px-4 py-3 text-end font-medium">{t('analytics.studies')}</th>
                <th className="px-4 py-3 text-end font-medium">{t('analytics.gaps')}</th>
                <th className="px-4 py-3 text-end font-medium">{t('analytics.notebook')}</th>
                <th className="px-4 py-3 text-end font-medium">{t('analytics.reports')}</th>
                <th className="px-4 py-3 text-end font-medium">{t('common.total')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E0D5]/70">
              {categories.map((cat) => {
                const rowSum =
                  cat.counts.projects +
                  cat.counts.studies +
                  cat.counts.comparisons +
                  cat.counts.gaps +
                  cat.counts.notebookEntries +
                  cat.counts.reports;
                return (
                  <tr
                    key={cat.code}
                    className="transition-colors hover:bg-[#F7F6F2]"
                  >
                    <td className="px-4 py-2.5 font-mono text-xs tabular-nums text-[#747D89]">
                      {String(cat.displayOrder).padStart(2, '0')}
                    </td>
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => onNavigateToCategory(cat.code)}
                        className="text-start font-medium text-[#101D35] hover:text-[#19365B]"
                      >
                        {categoryName(cat.code)}
                      </button>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold text-[#19365B]" dir="ltr">
                      {cat.code}
                    </td>
                    <td className="px-4 py-2.5 text-end font-mono text-xs tabular-nums text-[#19365B]">
                      {cat.counts.projects}
                    </td>
                    <td className="px-4 py-2.5 text-end font-mono text-xs tabular-nums text-[#19365B]">
                      {cat.counts.studies}
                    </td>
                    <td className="px-4 py-2.5 text-end font-mono text-xs tabular-nums text-[#19365B]">
                      {cat.counts.gaps}
                    </td>
                    <td className="px-4 py-2.5 text-end font-mono text-xs tabular-nums text-[#19365B]">
                      {cat.counts.notebookEntries}
                    </td>
                    <td className="px-4 py-2.5 text-end font-mono text-xs tabular-nums text-[#19365B]">
                      {cat.counts.reports}
                    </td>
                    <td className="px-4 py-2.5 text-end font-mono text-xs font-semibold tabular-nums text-[#101D35]">
                      {rowSum}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
