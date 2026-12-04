import React from 'react';
import { motion } from 'motion/react';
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
      {/* Theme Selection */}
      <section>
        <div className="pb-4 mb-5 border-b border-[#EFEAE3] flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1A1410] tracking-tight">
              {t.design.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#6B5D54] mt-1">
              {t.design.subtitle}
            </p>
          </div>
          {!proThemesUnlocked && (
            <button
              type="button"
              onClick={() => onRequireUpgrade(t.pricing.upgradeForTheme)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1E1612] hover:bg-[#32241D] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <Crown className="w-3.5 h-3.5 text-[#D4A373]" />
              <span>{t.pricing.upgradeNowBtn}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {THEME_LIST.map((theme) => {
            const active = profile.themeId === theme.id;
            const themeMeta = t.themes[theme.id];
            const isLocked =
              !proThemesUnlocked && !FREE_THEME_IDS.has(theme.id);
            return (
              <motion.button
                key={theme.id}
                whileTap={{ scale: 0.99 }}
                type="button"
                onClick={() => {
                  if (isLocked) {
                    onRequireUpgrade(t.pricing.upgradeForTheme);
                    return;
                  }
                  update('themeId', theme.id);
                }}
                className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border text-start transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1E1612] bg-[#FAF8F5] ring-1 ring-[#1E1612]/15'
                    : isLocked
                      ? 'border-[#EAE4DC] bg-[#FAF8F5] hover:border-[#C7B9A8]'
                      : 'border-[#EAE4DC] bg-white hover:border-[#C7B9A8]'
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
                    <div className="text-sm font-semibold text-[#1A1410] truncate">
                      {themeMeta?.name || theme.nameKu}
                    </div>
                    <div className="text-xs text-[#7D6E63] truncate mt-0.5">
                      {themeMeta?.subtitle || theme.subtitleKu}
                    </div>
                  </div>
                </div>

                {active ? (
                  <span className="w-5 h-5 rounded-full bg-[#1E1612] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                ) : isLocked ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold bg-[#1E1612] text-[#D4A373] rounded-md shrink-0">
                    <Crown className="w-3 h-3" />
                    <span>{t.pricing.proBadge}</span>
                  </span>
                ) : null}
              </motion.button>
            );
          })}
        </div>
      </section>

      <hr className="border-[#EFEAE3]" />

      {/* Button Style */}
      <section>
        <h3 className="text-base sm:text-lg font-bold text-[#1A1410] tracking-tight mb-4">
          {t.design.buttonStyleTitle}
        </h3>

        <div className="space-y-4">
          <div>
            <span className="block text-xs font-semibold text-[#4A3E36] mb-2">
              {t.design.cornersLabel}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {RADIUS_IDS.map((id) => {
                const active = profile.buttonRadius === id;
                return (
                  <motion.button
                    key={id}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => update('buttonRadius', id)}
                    className={`px-3 py-2.5 text-xs font-semibold border rounded-xl transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active
                        ? 'bg-[#1E1612] text-white border-[#1E1612]'
                        : 'bg-white text-[#4A3E36] border-[#DFD7CC] hover:border-[#BFB0A0]'
                    }`}
                  >
                    {t.radii[id]}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#4A3E36] mb-2">
              {t.design.fillLabel}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {VARIANT_IDS.map((id) => {
                const active = profile.buttonVariant === id;
                return (
                  <motion.button
                    key={id}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => update('buttonVariant', id)}
                    className={`px-3 py-2.5 text-xs font-semibold border rounded-xl transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active
                        ? 'bg-[#1E1612] text-white border-[#1E1612]'
                        : 'bg-white text-[#4A3E36] border-[#DFD7CC] hover:border-[#BFB0A0]'
                    }`}
                  >
                    {t.variants[id]}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
