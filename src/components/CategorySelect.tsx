import { useI18n } from '../i18n/I18nContext.tsx';
import { IBDAA_CATEGORIES, type CategoryCode } from '../data/categories.ts';

interface CategorySelectProps {
  value: string;
  onChange: (code: string) => void;
  includeAll?: boolean;
  id?: string;
  required?: boolean;
  className?: string;
}

export function CategorySelect({
  value,
  onChange,
  includeAll = false,
  id,
  required = false,
  className = '',
}: CategorySelectProps) {
  const { t, categoryName } = useI18n();

  return (
    <select
      id={id}
      value={value}
      required={required}
      onChange={(e) => onChange(e.target.value as CategoryCode | '')}
      className={`w-full rounded-lg border border-[#D8D3C6] bg-white px-3.5 py-2.5 text-sm text-[#101D35] focus:border-[#19365B] focus:outline-none focus:ring-2 focus:ring-[#19365B]/10 transition-colors ${className}`}
    >
      {includeAll && <option value="">{t('common.allCategories')}</option>}
      {!includeAll && (
        <option value="" disabled>
          {t('common.selectCategory')}
        </option>
      )}
      {IBDAA_CATEGORIES.map((cat) => (
        <option key={cat.code} value={cat.code}>
          {categoryName(cat.code)} ({cat.code})
        </option>
      ))}
    </select>
  );
}
