import React from 'react';
import { Check } from 'lucide-react';
import { BioProfile, ButtonRadius, ButtonVariant } from '../types/bio';
import { THEME_LIST } from '../data/themes';

interface DesignEditorProps {
  profile: BioProfile;
  onChange: (updated: BioProfile) => void;
}

const RADIUS_OPTIONS: Array<{ id: ButtonRadius; label: string }> = [
  { id: 'sharp', label: 'گۆشەی تیژ' },
  { id: 'soft', label: 'نەرم و مۆدێرن' },
  { id: 'pill', label: 'خڕ (بازنەیی)' },
];

const VARIANT_OPTIONS: Array<{ id: ButtonVariant; label: string }> = [
  { id: 'filled', label: 'پڕکراوە (بەهێز)' },
  { id: 'outline', label: 'چوارچێوەدار' },
  { id: 'subtle', label: 'سادە و نەرم' },
];

export const DesignEditor: React.FC<DesignEditorProps> = ({
  profile,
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
        <h2 className="text-base font-bold text-slate-900 mb-1">
          ڕووکار و ڕەنگەکان
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          ڕووکارێک هەڵبژێرە کە لەگەڵ ناسنامەی میدیایی یان بڕاندەکەت بگونجێت.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {THEME_LIST.map((theme) => {
            const active = profile.themeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => update('themeId', theme.id)}
                className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border text-right transition-all cursor-pointer ${
                  active
                    ? 'border-teal-700 bg-teal-50/40 ring-2 ring-teal-700/15'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Clean Color Swatch Preview */}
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
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {theme.nameKu}
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {theme.subtitleKu}
                    </div>
                  </div>
                </div>

                {active && (
                  <span className="w-5 h-5 rounded-full bg-teal-700 text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <hr className="border-slate-200" />

      {/* Button Style */}
      <section>
        <h3 className="text-sm font-bold text-slate-900 mb-3">
          شێوازی دوگمەی لینکەکان
        </h3>

        <div className="space-y-4">
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              شێوەی گۆشەکان
            </span>
            <div className="grid grid-cols-3 gap-2">
              {RADIUS_OPTIONS.map((opt) => {
                const active = profile.buttonRadius === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => update('buttonRadius', opt.id)}
                    className={`px-3 py-2.5 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              پڕی و چوارچێوە
            </span>
            <div className="grid grid-cols-3 gap-2">
              {VARIANT_OPTIONS.map((opt) => {
                const active = profile.buttonVariant === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => update('buttonVariant', opt.id)}
                    className={`px-3 py-2.5 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {opt.label}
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
