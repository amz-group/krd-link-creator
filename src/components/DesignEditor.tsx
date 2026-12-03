import React from 'react';
import { Check } from 'lucide-react';
import { BioProfile, ButtonRadius, ButtonVariant } from '../types/bio';
import { THEME_LIST } from '../data/themes';
import { Translations } from '../i18n/translations';

interface DesignEditorProps {
  profile: BioProfile;
  t: Translations;
  onChange: (updated: BioProfile) => void;
}

const RADIUS_IDS: ButtonRadius[] = ['sharp', 'soft', 'pill'];
const VARIANT_IDS: ButtonVariant[] = ['filled', 'outline', 'subtle'];

export const DesignEditor: React.FC<DesignEditorProps> = ({
  profile,
  t,
  onChange,
}) => {
  const update = <K extends keyof BioProfile>(key: K, value: BioProfile[K]) => {
    onChange({
      ...profile,
      [key]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-8">
      {/* Theme Selection */}
      <section>
        <div className="pb-4 mb-5 border-b border-[#EAE4D8]">
          <h2 className="font-editorial text-xl font-bold text-[#1C1917]">
            {t.design.title}
          </h2>
          <p className="text-xs text-[#57534E] mt-1">
            {t.design.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {THEME_LIST.map((theme) => {
            const active = profile.themeId === theme.id;
            const themeMeta = t.themes[theme.id];
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => update('themeId', theme.id)}
                className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border text-start transition-all cursor-pointer ${
                  active
                    ? 'border-[#1B365D] bg-[#F4F6FA] ring-1 ring-[#1B365D]/20'
                    : 'border-[#E2DCD0] bg-white hover:border-[#C8BFA9]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-11 h-11 rounded-lg border border-black/10 shrink-0 flex flex-col justify-between p-1.5"
                    style={{ backgroundColor: theme.swatchPrimary }}
                  >
                    <span
                      className="block h-1.5 w-6 rounded-full"
                      style={{ backgroundColor: theme.swatchAccent }}
                    />
                    <span
                      className="block h-2.5 w-full rounded-sm"
                      style={{ backgroundColor: theme.swatchSecondary }}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#1C1917] truncate">
                      {themeMeta?.name || theme.nameKu}
                    </div>
                    <div className="text-xs text-[#78716C] truncate mt-0.5">
                      {themeMeta?.subtitle || theme.subtitleKu}
                    </div>
                  </div>
                </div>

                {active && (
                  <span className="w-5 h-5 rounded-full bg-[#1B365D] text-[#FDFCFA] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <hr className="border-[#EAE4D8]" />

      {/* Button Style */}
      <section>
        <h3 className="font-editorial text-lg font-bold text-[#1C1917] mb-3.5">
          {t.design.buttonStyleTitle}
        </h3>

        <div className="space-y-4">
          <div>
            <span className="block text-xs font-semibold text-[#44403C] mb-2">
              {t.design.cornersLabel}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {RADIUS_IDS.map((id) => {
                const active = profile.buttonRadius === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => update('buttonRadius', id)}
                    className={`px-3 py-2.5 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active
                        ? 'bg-[#1B365D] text-[#FDFCFA] border-[#1B365D]'
                        : 'bg-white text-[#44403C] border-[#DDD6C7] hover:border-[#A8A29E]'
                    }`}
                  >
                    {t.radii[id]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#44403C] mb-2">
              {t.design.fillLabel}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {VARIANT_IDS.map((id) => {
                const active = profile.buttonVariant === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => update('buttonVariant', id)}
                    className={`px-3 py-2.5 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active
                        ? 'bg-[#1B365D] text-[#FDFCFA] border-[#1B365D]'
                        : 'bg-white text-[#44403C] border-[#DDD6C7] hover:border-[#A8A29E]'
                    }`}
                  >
                    {t.variants[id]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
