import { useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookMarked,
  BookOpen,
  Compass,
  FolderKanban,
  GitCompareArrows,
  NotebookPen,
  Search,
  Telescope,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.tsx';
import type { CategoryCode, CategoryDomainGroup } from '../data/categories.ts';
import type { CategorySummary, WorkspaceView } from '../types/raseen.ts';
import { CategoryIcon } from './CategoryIcon.tsx';
import { KnowledgeNetworkVisual } from './KnowledgeNetworkVisual.tsx';

interface EditorialHomeViewProps {
  categories: CategorySummary[];
  loading: boolean;
  isAuthenticated: boolean;
  onStartResearch: () => void;
  onOpenView: (view: WorkspaceView, categoryCode?: string) => void;
}

const DOMAIN_GROUPS: Array<'all' | CategoryDomainGroup> = [
  'all',
  'life',
  'physical',
  'engineering',
  'computing',
  'social',
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function EditorialHomeView({
  categories,
  loading,
  isAuthenticated,
  onStartResearch,
  onOpenView,
}: EditorialHomeViewProps) {
  const { lang, dir, t, categoryName, categoryDesc } = useI18n();
  const [query, setQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState<'all' | CategoryDomainGroup>('all');
  const [detailCategory, setDetailCategory] = useState<CategorySummary | null>(null);

  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const networkY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 24]);

  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories.filter((cat) => {
      if (activeGroup !== 'all' && cat.domainGroup !== activeGroup) return false;
      if (!q) return true;
      return (
        cat.code.toLowerCase().includes(q) ||
        cat.nameAr.toLowerCase().includes(q) ||
        cat.nameEn.toLowerCase().includes(q) ||
        cat.descriptionAr.toLowerCase().includes(q) ||
        cat.descriptionEn.toLowerCase().includes(q)
      );
    });
  }, [categories, query, activeGroup]);

  const realTotals = useMemo(() => {
    let projects = 0;
    let studies = 0;
    let activeCategories = 0;
    for (const c of categories) {
      projects += c.counts.projects;
      studies += c.counts.studies;
      if (
        c.counts.projects > 0 ||
        c.counts.studies > 0 ||
        c.counts.gaps > 0 ||
        c.counts.notebookEntries > 0 ||
        c.counts.reports > 0
      ) {
        activeCategories += 1;
      }
    }
    return { projects, studies, activeCategories };
  }, [categories]);

  const researchTools: Array<{
    num: string;
    titleKey: string;
    descKey: string;
    icon: typeof Telescope;
    action: () => void;
  }> = [
    {
      num: '01',
      titleKey: 'tools.1.title',
      descKey: 'tools.1.desc',
      icon: Telescope,
      action: () => {
        document.getElementById('explore-section')?.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      num: '02',
      titleKey: 'tools.2.title',
      descKey: 'tools.2.desc',
      icon: BookOpen,
      action: () => onOpenView('library'),
    },
    {
      num: '03',
      titleKey: 'tools.3.title',
      descKey: 'tools.3.desc',
      icon: NotebookPen,
      action: () => onOpenView('notebook'),
    },
    {
      num: '04',
      titleKey: 'tools.4.title',
      descKey: 'tools.4.desc',
      icon: FolderKanban,
      action: () => onOpenView('projects'),
    },
    {
      num: '05',
      titleKey: 'tools.5.title',
      descKey: 'tools.5.desc',
      icon: GitCompareArrows,
      action: () => onOpenView('comparisons'),
    },
    {
      num: '06',
      titleKey: 'tools.6.title',
      descKey: 'tools.6.desc',
      icon: Compass,
      action: () => onOpenView('gaps'),
    },
    {
      num: '07',
      titleKey: 'tools.7.title',
      descKey: 'tools.7.desc',
      icon: BookMarked,
      action: () => onOpenView('notebook'),
    },
    {
      num: '08',
      titleKey: 'tools.8.title',
      descKey: 'tools.8.desc',
      icon: BarChart3,
      action: () => onOpenView('analytics'),
    },
  ];

  function scrollToExplore() {
    document.getElementById('explore-section')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="bg-[#F7F6F2] text-[#101D35]">
      {/* HERO SECTION */}
      <section
        ref={heroRef}
        id="home-section"
        className="relative overflow-hidden border-b border-[#E4E0D5] bg-[#F7F6F2]"
      >
        {/* Slow drifting fine geometric drafting lines in background */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
          preserveAspectRatio="xMidYMid slice"
          viewBox="0 0 1440 820"
        >
          <g className="animate-subtle-drift">
            <line x1="0" y1="140" x2="1440" y2="140" stroke="#101D35" strokeOpacity="0.045" strokeWidth="1" />
            <line x1="0" y1="680" x2="1440" y2="680" stroke="#B69A68" strokeOpacity="0.16" strokeWidth="1" />
            <line x1="220" y1="0" x2="220" y2="820" stroke="#101D35" strokeOpacity="0.04" strokeWidth="1" />
            <line x1="1220" y1="0" x2="1220" y2="820" stroke="#101D35" strokeOpacity="0.04" strokeWidth="1" />
            <circle cx="1220" cy="140" r="180" fill="none" stroke="#19365B" strokeOpacity="0.045" strokeWidth="0.9" />
            <circle cx="220" cy="680" r="240" fill="none" stroke="#B69A68" strokeOpacity="0.11" strokeWidth="0.9" />
          </g>
        </svg>

        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Editorial Copy Column */}
            <motion.div
              style={{ y: copyY }}
              className="lg:col-span-6 space-y-7"
            >
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="text-xs font-medium tracking-[0.14em] text-[#526F91]"
              >
                {t('hero.kicker')}
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.1, ease: EASE }}
                className={`text-4xl font-semibold leading-[1.22] text-[#101D35] sm:text-5xl lg:text-[3.5rem] [text-wrap:balance] ${
                  lang === 'en' ? 'tracking-[-0.025em]' : ''
                }`}
              >
                <span className="block">{t('hero.titleLine1')}</span>
                <span className="mt-1 block text-[#19365B]">{t('hero.titleLine2')}</span>
              </motion.h1>

              {/* Delicate Champagne Gold divider */}
              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.25, ease: EASE }}
                style={{ transformOrigin: dir === 'rtl' ? 'right' : 'left' }}
                className="h-px w-20 bg-[#B69A68]"
              />

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
                className="max-w-xl text-base leading-[1.9] text-[#526F91] sm:text-[1.0625rem]"
              >
                {t('hero.subtitle')}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.42, ease: EASE }}
                className="flex flex-wrap items-center gap-4 pt-2"
              >
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  type="button"
                  onClick={onStartResearch}
                  className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-[#101D35] px-7 py-3.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#19365B] whitespace-nowrap shrink-0"
                >
                  <span>{t('hero.ctaPrimary')}</span>
                  <ArrowIcon className="h-4 w-4 text-[#B69A68]" strokeWidth={1.75} />
                </motion.button>

                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  type="button"
                  onClick={scrollToExplore}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#101D35]/20 bg-white/70 px-7 py-3.5 text-sm font-medium text-[#101D35] transition-colors hover:border-[#B69A68] hover:bg-white whitespace-nowrap shrink-0"
                >
                  <span>{t('hero.ctaSecondary')}</span>
                </motion.button>
              </motion.div>
            </motion.div>

            {/* Abstract Interactive Knowledge Network Visual */}
            <motion.div
              style={{ y: networkY }}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.0, delay: 0.2, ease: EASE }}
              className="lg:col-span-6"
            >
              <KnowledgeNetworkVisual
                onSelectCategory={(code: CategoryCode) => onOpenView('projects', code)}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 01: THE 22 OFFICIAL IBDAA RESEARCH CATEGORIES */}
      <section
        id="explore-section"
        className="border-b border-[#E4E0D5] bg-[#FFFFFF] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
          >
            <div className="max-w-2xl">
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-3xl font-light text-[#B69A68] tabular-nums">
                  01
                </span>
                <span className="h-px w-10 bg-[#B69A68]/60" aria-hidden="true" />
                <span className="text-xs font-medium tracking-[0.14em] text-[#526F91]">
                  {t('categories.kicker')}
                </span>
              </div>
              <h2 className="mt-4 text-3xl font-semibold text-[#101D35] sm:text-4xl [text-wrap:balance]">
                {t('categories.title')}
              </h2>
              <p className="mt-3 text-sm leading-[1.85] text-[#747D89] sm:text-base">
                {t('categories.subtitle')}
              </p>
            </div>

            <div className="text-xs text-[#747D89] tabular-nums whitespace-nowrap shrink-0">
              {filteredCategories.length} {t('categories.countLabel')} · {t('categories.officialNote')}
            </div>
          </motion.div>

          {/* Search & Domain Group Tabs */}
          <div className="mt-10 space-y-5">
            <div className="relative max-w-xl">
              <Search
                className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[#747D89] ${
                  dir === 'rtl' ? 'right-4' : 'left-4'
                }`}
                strokeWidth={1.6}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('categories.searchPlaceholder')}
                aria-label={t('categories.searchPlaceholder')}
                className={`w-full rounded-lg border border-[#E4E0D5] bg-[#F7F6F2]/60 py-3 text-sm text-[#101D35] placeholder:text-[#747D89] focus:border-[#19365B] focus:bg-white focus:outline-none transition-colors ${
                  dir === 'rtl' ? 'pr-11 pl-4' : 'pl-11 pr-4'
                }`}
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[#E4E0D5]">
              {DOMAIN_GROUPS.map((grp) => {
                const active = activeGroup === grp;
                return (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setActiveGroup(grp)}
                    className={`relative pb-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active ? 'text-[#101D35]' : 'text-[#747D89] hover:text-[#19365B]'
                    }`}
                  >
                    {t(`group.${grp}`)}
                    {active && (
                      <motion.span
                        layoutId="categoryGroupUnderline"
                        className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-[#B69A68]"
                        transition={{ duration: 0.25, ease: EASE }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editorial Cards Grid */}
          {loading ? (
            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-44 rounded-lg border border-[#E4E0D5] bg-[#F7F6F2]/50 animate-pulse"
                />
              ))}
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="mt-10 rounded-lg border border-[#E4E0D5] bg-[#F7F6F2]/50 p-12 text-center">
              <p className="text-sm text-[#526F91]">{t('categories.emptySearch')}</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveGroup('all');
                }}
                className="mt-4 rounded-lg border border-[#D8D3C6] bg-white px-5 py-2 text-xs font-medium text-[#101D35] hover:border-[#B69A68]"
              >
                {t('categories.resetFilter')}
              </button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredCategories.map((cat, idx) => {
                const orderStr = String(cat.displayOrder).padStart(2, '0');
                const primaryName = categoryName(cat.code);
                const secondaryName = lang === 'ar' ? cat.nameEn : cat.nameAr;

                return (
                  <motion.article
                    key={cat.code}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{
                      duration: 0.55,
                      delay: Math.min((idx % 6) * 0.04, 0.2),
                      ease: EASE,
                    }}
                    whileHover={{ y: -3 }}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-[#E4E0D5] bg-[#F7F6F2]/35 p-6 transition-colors duration-300 hover:border-[#B69A68]/75 hover:bg-white hover:shadow-[0_12px_32px_-20px_rgba(16,29,53,0.18)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E4E0D5] bg-white text-[#19365B] transition-all duration-300 group-hover:border-[#B69A68]/60 group-hover:text-[#101D35]">
                          <CategoryIcon
                            iconKey={cat.iconKey}
                            className="h-[18px] w-[18px] transition-transform duration-300 group-hover:scale-110"
                          />
                        </div>
                        <div
                          className="flex items-center gap-2 font-mono text-[11px] tabular-nums text-[#747D89]"
                          dir="ltr"
                        >
                          <span>{orderStr}</span>
                          <span aria-hidden="true">/</span>
                          <span className="font-semibold tracking-[0.12em] text-[#19365B]">
                            {cat.code}
                          </span>
                        </div>
                      </div>

                      <h3 className="mt-5 text-[1.0625rem] font-semibold leading-snug text-[#101D35]">
                        {primaryName}
                      </h3>
                      <p
                        className={`mt-1 text-xs text-[#526F91] ${
                          lang === 'ar' ? 'tracking-[0.02em]' : ''
                        }`}
                        dir={lang === 'ar' ? 'ltr' : 'rtl'}
                        style={{ textAlign: dir === 'rtl' ? 'right' : 'left' }}
                      >
                        {secondaryName}
                      </p>
                      <p className="mt-3 line-clamp-2 text-xs leading-[1.8] text-[#747D89]">
                        {categoryDesc(cat.code)}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#E4E0D5]/80 pt-4">
                      <span className="text-[11px] text-[#747D89] tabular-nums truncate">
                        {cat.counts.projects} {t('categories.projectsCount')} · {cat.counts.studies}{' '}
                        {t('categories.studiesCount')}
                      </span>

                      <div className="flex items-center gap-3.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setDetailCategory(cat)}
                          className="text-xs font-medium text-[#747D89] hover:text-[#101D35] transition-colors whitespace-nowrap"
                        >
                          {t('categories.viewDetails')}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenView('projects', cat.code)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#19365B] hover:text-[#101D35] transition-colors whitespace-nowrap"
                        >
                          <span>{t('categories.openProjects')}</span>
                          <ArrowIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                        </button>
                      </div>
                    </div>

                    {/* Subtle gold bottom rule reveal on hover */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-center scale-x-0 bg-[#B69A68] transition-transform duration-300 group-hover:scale-x-100"
                    />
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 02: YOUR RESEARCH TOOLS IN ONE SPACE */}
      <section className="border-b border-[#E4E0D5] bg-[#F7F6F2] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="max-w-2xl"
          >
            <div className="flex items-baseline gap-4">
              <span className="font-mono text-3xl font-light text-[#B69A68] tabular-nums">
                02
              </span>
              <span className="h-px w-10 bg-[#B69A68]/60" aria-hidden="true" />
              <span className="text-xs font-medium tracking-[0.14em] text-[#526F91]">
                {t('tools.kicker')}
              </span>
            </div>
            <h2 className="mt-4 text-3xl font-semibold text-[#101D35] sm:text-4xl [text-wrap:balance]">
              {t('tools.title')}
            </h2>
            <p className="mt-3 text-sm leading-[1.85] text-[#747D89] sm:text-base">
              {t('tools.subtitle')}
            </p>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[#E4E0D5] bg-[#E4E0D5] sm:grid-cols-2 lg:grid-cols-4">
            {researchTools.map((tool, idx) => {
              const Icon = tool.icon;
              return (
                <motion.button
                  key={tool.num}
                  type="button"
                  onClick={tool.action}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: idx * 0.05, ease: EASE }}
                  className="group flex flex-col justify-between bg-white p-7 text-start transition-colors duration-300 hover:bg-[#FCFBF8]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <Icon
                        className="h-5 w-5 text-[#19365B] transition-transform duration-300 group-hover:scale-110 group-hover:text-[#B69A68]"
                        strokeWidth={1.5}
                      />
                      <span className="font-mono text-xs tabular-nums text-[#B69A68]">
                        {tool.num}
                      </span>
                    </div>
                    <h3 className="mt-6 text-base font-semibold text-[#101D35]">
                      {t(tool.titleKey)}
                    </h3>
                    <p className="mt-2 text-xs leading-[1.8] text-[#747D89]">
                      {t(tool.descKey)}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-1.5 text-xs font-medium text-[#19365B] group-hover:text-[#101D35]">
                    <span>{t('common.open')}</span>
                    <ArrowIcon
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                      strokeWidth={1.6}
                    />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 03: ABOUT رصين & LIVE REAL METRICS */}
      <section
        id="about-section"
        className="bg-[#101D35] py-20 text-[#F7F6F2] lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, ease: EASE }}
              className="lg:col-span-7"
            >
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-3xl font-light text-[#B69A68] tabular-nums">
                  03
                </span>
                <span className="h-px w-10 bg-[#B69A68]/60" aria-hidden="true" />
                <span className="text-xs font-medium tracking-[0.14em] text-[#B69A68]">
                  {t('about.kicker')}
                </span>
              </div>
              <h2 className="mt-6 text-2xl font-medium leading-[1.45] text-white sm:text-3xl lg:text-[2.15rem] [text-wrap:balance]">
                {t('about.title')}
              </h2>
            </motion.div>

            {/* Real live database figures (no fake stats!) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, delay: 0.12, ease: EASE }}
              className="lg:col-span-5"
            >
              <div className="grid grid-cols-2 gap-x-8 gap-y-8 border-t border-white/15 pt-8">
                <div>
                  <div className="font-mono text-3xl font-light text-[#B69A68] tabular-nums">
                    {categories.length || 22}
                  </div>
                  <div className="mt-1.5 text-xs text-slate-300">
                    {t('about.statCategories')}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-3xl font-light text-white tabular-nums">
                    {realTotals.projects}
                  </div>
                  <div className="mt-1.5 text-xs text-slate-300">
                    {t('about.statProjects')}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-3xl font-light text-white tabular-nums">
                    {realTotals.studies}
                  </div>
                  <div className="mt-1.5 text-xs text-slate-300">
                    {t('about.statStudies')}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-3xl font-light text-white tabular-nums">
                    {realTotals.activeCategories}
                  </div>
                  <div className="mt-1.5 text-xs text-slate-300">
                    {t('about.statActive')}
                  </div>
                </div>
              </div>
              <p className="mt-6 text-[11px] leading-relaxed text-slate-400">
                {isAuthenticated ? t('about.emptyStatsNote') : t('auth.requiredBody')}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Category Details Modal */}
      {detailCategory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101D35]/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setDetailCategory(null)}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.25, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-xl border border-[#E4E0D5] bg-white p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E4E0D5] pb-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#E4E0D5] bg-[#F7F6F2] text-[#19365B]">
                  <CategoryIcon iconKey={detailCategory.iconKey} className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-[#B69A68]" dir="ltr">
                    <span>#{String(detailCategory.displayOrder).padStart(2, '0')}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold tracking-[0.12em] text-[#19365B]">
                      {detailCategory.code}
                    </span>
                  </div>
                  <h3 className="mt-1 text-lg font-semibold text-[#101D35]">
                    {categoryName(detailCategory.code)}
                  </h3>
                  <p className="text-xs text-[#526F91]">
                    {lang === 'ar' ? detailCategory.nameEn : detailCategory.nameAr}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailCategory(null)}
                aria-label={t('common.close')}
                className="rounded-md p-1.5 text-[#747D89] hover:bg-[#F7F6F2] hover:text-[#101D35]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <p className="text-sm leading-[1.85] text-[#526F91]">
                {categoryDesc(detailCategory.code)}
              </p>

              <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-[#E4E0D5] bg-[#E4E0D5] text-center">
                <div className="bg-[#F7F6F2]/70 py-3.5">
                  <div className="font-mono text-lg font-semibold text-[#101D35] tabular-nums">
                    {detailCategory.counts.projects}
                  </div>
                  <div className="text-xs text-[#747D89]">{t('categories.projectsCount')}</div>
                </div>
                <div className="bg-[#F7F6F2]/70 py-3.5">
                  <div className="font-mono text-lg font-semibold text-[#101D35] tabular-nums">
                    {detailCategory.counts.studies}
                  </div>
                  <div className="text-xs text-[#747D89]">{t('categories.studiesCount')}</div>
                </div>
                <div className="bg-[#F7F6F2]/70 py-3.5">
                  <div className="font-mono text-lg font-semibold text-[#101D35] tabular-nums">
                    {detailCategory.counts.gaps}
                  </div>
                  <div className="text-xs text-[#747D89]">{t('categories.gapsCount')}</div>
                </div>
              </div>

              <div className="border-t border-[#E4E0D5] pt-4">
                <h4 className="text-xs font-semibold text-[#101D35]">
                  {t('categories.subcategoriesFuture')}
                </h4>
                <p className="mt-1.5 text-xs text-[#747D89]">
                  {detailCategory.subcategories.length > 0
                    ? detailCategory.subcategories
                        .map((s) => (lang === 'ar' ? s.nameAr : s.nameEn))
                        .join(' · ')
                    : t('categories.noSubcategories')}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E4E0D5] pt-4">
              <button
                type="button"
                onClick={() => {
                  const code = detailCategory.code;
                  setDetailCategory(null);
                  onOpenView('library', code);
                }}
                className="rounded-lg border border-[#D8D3C6] bg-white px-4 py-2 text-xs font-medium text-[#101D35] hover:border-[#B69A68] whitespace-nowrap"
              >
                {t('nav.library')}
              </button>
              <button
                type="button"
                onClick={() => {
                  const code = detailCategory.code;
                  setDetailCategory(null);
                  onOpenView('projects', code);
                }}
                className="rounded-lg bg-[#101D35] px-4 py-2 text-xs font-medium text-white hover:bg-[#19365B] whitespace-nowrap"
              >
                {t('categories.openProjects')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
