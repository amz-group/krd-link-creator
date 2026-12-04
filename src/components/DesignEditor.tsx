import React from 'react';
import { Check, Crown } from 'lucide-react';
import { BioProfile, ButtonRadius, ButtonVariant } from '../types/bio';
import { THEME_LIST } from '../data/themes';
import { Translations } from '../i18n/translations';
import {
  FREE_THEME_IDS,
  PLAN_LIMITS,
  PlanTierId,
} from '../services/paymentService';

interface DesignEditorProps {
  profile: BioProfile;
  activePlan: PlanTierId;
  t: Translations;
  onChange: (updated: BioProfile) => void;
  onRequireUpgrade: (reason: string) => void;
}

const RADIUS_IDS: ButtonRadius[] = ['sharp', 'soft', 'pill'];
const VARIANT_IDS: ButtonVariant[] = ['filled', 'outline', 'subtle'];

export const DesignEditor: React.FC<DesignEditorProps> = ({
  profile,
  activePlan,
  t,
  onChange,
  onRequireUpgrade,
}) => {
  const proThemesUnlocked = PLAN_LIMITS[activePlan].proThemes;

  const update = <K extends keyof BioProfile>(key: K, value: BioProfile[K]) => {
    onChange({
      ...profile,
      [key]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-8 text-[#1A1410]">
      {/* Classic Visual Theme Lookbook */}
      <section>
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-bold text-[#1A1410] tracking-tight">
            {t.design.title}
          </h2>
          {!proThemesUnlocked && (
            <button
              type="button"
              onClick={() => onRequireUpgrade(t.pricing.upgradeForTheme)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1C1511] hover:bg-[#32241D] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Crown className="w-3.5 h-3.5 text-[#D4A373]" />
              <span>{t.pricing.upgradeNowBtn}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {THEME_LIST.map((theme) => {
            const active = profile.themeId === theme.id;
            const themeMeta = t.themes[theme.id];
            const isLocked =
              !proThemesUnlocked && !FREE_THEME_IDS.has(theme.id);
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => {
                  if (isLocked) {
                    onRequireUpgrade(t.pricing.upgradeForTheme);
                    return;
                  }
                  update('themeId', theme.id);
                }}
                className={`group text-start rounded-xl border p-2 transition-all cursor-pointer ${
                  active
                    ? 'border-[#1C1511] ring-1 ring-[#1C1511]'
                    : 'border-[#EAE4DC] hover:border-[#C8BEB3]'
                }`}
              >
                {/* Miniature Classic Page Preview */}
                <div
                  className="relative h-24 rounded-lg border border-black/8 p-3 flex flex-col items-center justify-center gap-1.5 overflow-hidden"
                  style={{ backgroundColor: theme.swatchPrimary }}
                >
                  <span
                    className="w-5 h-5 rounded-full border border-white/25"
                    style={{ backgroundColor: theme.swatchAccent }}
                  />
                  <span
                    className="w-3/4 h-2.5 rounded-full opacity-90"
                    style={{ backgroundColor: theme.swatchSecondary }}
                  />
                  <span
                    className="w-3/4 h-2.5 rounded-full opacity-65"
                    style={{ backgroundColor: theme.swatchSecondary }}
                  />

                  {active && (
                    <span className="absolute top-1.5 end-1.5 w-5 h-5 rounded-full bg-[#1C1511] text-white flex items-center justify-center shadow-xs">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                  {isLocked && !active && (
                    <span className="absolute top-1.5 end-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-semibold bg-[#1C1511]/90 text-[#D4A373] rounded-md">
                      <Crown className="w-2.5 h-2.5" />
                      <span>{t.pricing.proBadge}</span>
                    </span>
                  )}
                </div>

                <div className="pt-2 px-1 flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-[#1A1410] truncate">
                    {themeMeta?.name || theme.nameKu}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <hr className="border-[#EFEAE2]" />

      {/* Classic Tactile Button Shape & Style */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <span className="block text-xs font-semibold text-[#4A3E36] mb-2.5">
            {t.design.cornersLabel}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {RADIUS_IDS.map((id) => {
              const active = profile.buttonRadius === id;
              const previewRadius =
                id === 'sharp'
                  ? 'rounded-xs'
                  : id === 'soft'
                    ? 'rounded-md'
                    : 'rounded-full';
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => update('buttonRadius', id)}
                  className={`flex flex-col items-center gap-2 py-3 px-2 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#1C1511] bg-[#FAF8F5] text-[#1A1410]'
                      : 'border-[#EAE4DC] bg-white text-[#6B5D54] hover:border-[#C8BEB3]'
                  }`}
                >
                  <span
                    className={`w-10 h-3.5 border-2 ${previewRadius} ${
                      active
                        ? 'border-[#1C1511] bg-[#1C1511]'
                        : 'border-[#96877B]'
                    }`}
                  />
                  <span className="text-[11px] font-medium whitespace-nowrap">
                    {t.radii[id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#4A3E36] mb-2.5">
            {t.design.fillLabel}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {VARIANT_IDS.map((id) => {
              const active = profile.buttonVariant === id;
              const previewStyle =
                id === 'filled'
                  ? 'bg-[#1C1511] border-[#1C1511]'
                  : id === 'outline'
                    ? 'bg-transparent border-[#1C1511]'
                    : 'bg-[#E9E2D8] border-[#E9E2D8]';
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => update('buttonVariant', id)}
                  className={`flex flex-col items-center gap-2 py-3 px-2 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#1C1511] bg-[#FAF8F5] text-[#1A1410]'
                      : 'border-[#EAE4DC] bg-white text-[#6B5D54] hover:border-[#C8BEB3]'
                  }`}
                >
                  <span
                    className={`w-10 h-3.5 rounded-md border-2 ${previewStyle}`}
                  />
                  <span className="text-[11px] font-medium whitespace-nowrap">
                    {t.variants[id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
