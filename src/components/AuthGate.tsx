import { LogIn, ShieldCheck } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.tsx';

interface AuthGateProps {
  onSignIn: () => void;
  signingIn?: boolean;
}

export function AuthGate({ onSignIn, signingIn = false }: AuthGateProps) {
  const { t } = useI18n();

  return (
    <div className="mx-auto my-12 max-w-lg rounded-xl border border-[#E4E0D5] bg-white p-10 text-center">
      <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-lg border border-[#E4E0D5] bg-[#F7F6F2] text-[#19365B]">
        <ShieldCheck className="h-5 w-5" strokeWidth={1.6} />
      </div>
      <h2 className="text-lg font-semibold text-[#101D35]">{t('auth.requiredTitle')}</h2>
      <div className="mx-auto my-3 h-px w-12 bg-[#B69A68]" />
      <p className="text-sm leading-[1.85] text-[#526F91]">{t('auth.requiredBody')}</p>
      <button
        type="button"
        onClick={onSignIn}
        disabled={signingIn}
        className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-[#101D35] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#19365B] disabled:opacity-60 whitespace-nowrap shrink-0"
      >
        <LogIn className="h-4 w-4 text-[#B69A68]" strokeWidth={1.75} />
        <span>{t('auth.signInGoogle')}</span>
      </button>
    </div>
  );
}
