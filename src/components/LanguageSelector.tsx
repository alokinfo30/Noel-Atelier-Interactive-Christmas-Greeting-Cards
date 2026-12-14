import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import {
  LANGUAGES,
  getLanguageMeta,
  type LanguageCode,
} from '../i18n/translations';

interface LanguageSelectorProps {
  language: LanguageCode;
  onChange: (lang: LanguageCode) => void;
}

export function LanguageSelector({ language, onChange }: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const activeMeta = getLanguageMeta(language);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Language: ${activeMeta.nativeName}`}
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#091426]/85 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-200/40 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
      >
        <Globe className="h-4 w-4 shrink-0 text-amber-200/85" aria-hidden="true" />
        <span className="hidden sm:inline">{activeMeta.nativeName}</span>
        <span className="uppercase sm:hidden">{activeMeta.code}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select language"
          className="absolute end-0 z-50 mt-2 max-h-72 w-48 overflow-y-auto rounded-2xl border border-amber-200/20 bg-[#081325]/96 p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-lg"
        >
          {LANGUAGES.map((lang) => {
            const selected = lang.code === language;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(lang.code);
                  setOpen(false);
                }}
                className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-xs font-medium transition-colors ${
                  selected
                    ? 'bg-amber-300/20 text-amber-100'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                <span>{lang.nativeName}</span>
                {selected ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                ) : (
                  <span className="text-[10px] text-slate-500">{lang.englishName}</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
