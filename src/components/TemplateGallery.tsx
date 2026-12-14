import { useState } from 'react';
import { Check } from 'lucide-react';
import type { CardTemplate } from '../data/cardTemplates';
import type { TranslationBundle } from '../i18n/translations';
import { CardOrnamentIllustration } from './CardOrnamentIllustration';

interface TemplateGalleryProps {
  templates: CardTemplate[];
  selectedId: number;
  recipientName: string;
  largeText: boolean;
  t: TranslationBundle;
  onSelect: (templateId: number) => void;
}

export function TemplateGallery({
  templates,
  selectedId,
  recipientName,
  largeText,
  t,
  onSelect,
}: TemplateGalleryProps) {
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const previewName = recipientName.trim() || t.defaultRecipient;

  return (
    <section
      id="designs"
      aria-labelledby="designs-heading"
      className="mx-auto mt-14 w-full max-w-[1200px] border-t border-white/10 pt-12 sm:mt-20 sm:pt-16"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-amber-200/75 uppercase">
            {t.curatedEditions}
          </p>
          <h2
            id="designs-heading"
            className={`font-display mt-2 font-semibold tracking-tight text-amber-50 [text-wrap:balance] ${
              largeText ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            {t.chooseDesignHeading}
          </h2>
        </div>
        <p
          className={`max-w-md leading-relaxed text-slate-300/80 ${
            largeText ? 'text-base' : 'text-sm'
          }`}
        >
          {t.chooseDesignSubtitle}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
        {templates.map((template) => {
          const isSelected = template.id === selectedId;
          const imgFailed = Boolean(failedImages[template.id]);

          return (
            <button
              key={template.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(template.id)}
              className={`group flex flex-col rounded-2xl border p-3.5 text-start transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                isSelected
                  ? 'border-amber-300/75 bg-[#0e1b30]/90 shadow-[0_18px_44px_-16px_rgba(235,191,92,0.35)]'
                  : 'border-white/10 bg-[#081222]/70 hover:-translate-y-1 hover:border-amber-200/35 hover:bg-[#0b172b]/85'
              }`}
            >
              {/* Live miniature card preview */}
              <div
                className="relative aspect-[4/4.2] w-full overflow-hidden rounded-[12px] p-[1.5px]"
                style={{ backgroundImage: template.borderGradient }}
              >
                <div
                  className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[10.5px] px-5 py-6 text-center"
                  style={{ background: template.fallbackGradient }}
                >
                  {!imgFailed && (
                    <img
                      src={template.imageSrc}
                      alt={`${template.name} preview`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [template.id]: true }))
                      }
                      className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06] ${template.imageFramingClass}`}
                    />
                  )}
                  <div className={`absolute inset-0 ${template.scrimClass}`} />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3 rounded-[7px] border"
                    style={{ borderColor: template.innerBorderColor }}
                  />

                  <div className="relative z-10 flex flex-col items-center">
                    <CardOrnamentIllustration
                      styleType={template.animationStyle}
                      compact
                    />
                    <span
                      className={`font-display mt-2 text-base font-medium tracking-wide ${template.greetingHeadingClass}`}
                    >
                      {t.merryChristmas}
                    </span>
                    <span
                      className={`font-calligraphy mt-0.5 max-w-[200px] truncate text-3xl leading-tight ${template.recipientTextClass}`}
                    >
                      {previewName}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quiet unboxed editorial caption */}
              <div className="mt-4 flex flex-1 flex-col justify-between px-1 pb-1">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400">{template.editionLabel}</span>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 font-medium text-amber-300 whitespace-nowrap">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.selectedLabel}</span>
                      </span>
                    )}
                  </div>
                  <h3 className="font-display mt-1.5 text-xl font-semibold text-amber-50 transition-colors group-hover:text-amber-200">
                    {template.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300/80">
                    {template.subtitle}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
