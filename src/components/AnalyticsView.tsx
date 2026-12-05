import React from 'react';
import { BarChart3, RotateCcw } from 'lucide-react';
import { BioProfile, ProfileAnalytics } from '../types/bio';
import { PlatformIcon } from './PlatformIcon';
import { AppLang, LANG_META, Translations } from '../i18n/translations';

interface AnalyticsViewProps {
  profile: BioProfile;
  analytics: ProfileAnalytics;
  lang: AppLang;
  t: Translations;
  onResetAnalytics: () => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  profile,
  analytics,
  lang,
  t,
  onResetAnalytics,
}) => {
  const isRtl = LANG_META[lang].dir === 'rtl';
  const linkBlocks = profile.blocks.filter((b) => b.type !== 'heading');
  const totalClicks = Object.values(analytics.clicksByBlock).reduce(
    (sum, n) => sum + n,
    0
  );
  const ctr =
    analytics.views > 0
      ? ((totalClicks / analytics.views) * 100).toFixed(1)
      : '0.0';

  const maxBlockClicks = Math.max(
    1,
    ...linkBlocks.map((b) => analytics.clicksByBlock[b.id] || 0)
  );

  const sortedBlocks = [...linkBlocks].sort(
    (a, b) =>
      (analytics.clicksByBlock[b.id] || 0) - (analytics.clicksByBlock[a.id] || 0)
  );

  const formatTime = (iso: string) => {
    const locale = lang === 'ku' ? 'ckb-IQ' : lang === 'ar' ? 'ar-IQ' : 'en-US';
    try {
      return new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso.slice(11, 19);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#DCE4F0]">
        <div>
          <p className="text-xs font-medium text-[#64748B] mb-1.5">
            {t.analytics.kicker}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0B132B] tracking-tight">
            {t.analytics.title}
          </h1>
          <p className="text-sm text-[#475569] mt-2">
            {t.analytics.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onResetAnalytics}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#334155] bg-[#FFFFFF] border border-[#CBD5E1] rounded-lg hover:bg-[#EBF2FC] transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t.analytics.resetBtn}</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x ${
          isRtl ? 'sm:divide-x-reverse' : ''
        } divide-[#DCE4F0] bg-[#FFFFFF] border border-[#DCE4F0] rounded-xl overflow-hidden`}
      >
        <div className="p-6">
          <div className="text-xs font-medium text-[#64748B]">
            {t.analytics.viewsLabel}
          </div>
          <div className="mt-2 text-3xl font-bold text-[#0B132B] font-mono-num">
            {analytics.views}
          </div>
          <div className="mt-1 text-xs text-[#64748B]">
            {t.analytics.viewsSub}
          </div>
        </div>

        <div className="p-6">
          <div className="text-xs font-medium text-[#64748B]">
            {t.analytics.clicksLabel}
          </div>
          <div className="mt-2 text-3xl font-bold text-[#0B132B] font-mono-num">
            {totalClicks}
          </div>
          <div className="mt-1 text-xs text-[#64748B]">
            {t.analytics.clicksSub(linkBlocks.length)}
          </div>
        </div>

        <div className="p-6">
          <div className="text-xs font-medium text-[#64748B]">
            {t.analytics.ctrLabel}
          </div>
          <div className="mt-2 text-3xl font-bold text-[#B47B12] font-mono-num">
            {ctr}%
          </div>
          <div className="mt-1 text-xs text-[#64748B]">
            {t.analytics.ctrSub}
          </div>
        </div>
      </div>

      {/* Per-Link Breakdown Table */}
      <section className="bg-[#FFFFFF] border border-[#DCE4F0] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#DCE4F0] flex items-center justify-between">
          <h2 className="font-editorial text-lg font-bold text-[#0B132B]">
            {t.analytics.tableTitle}
          </h2>
          <span className="text-xs text-[#64748B] tabular-nums">
            {t.analytics.linksCount(sortedBlocks.length)}
          </span>
        </div>

        {sortedBlocks.length === 0 ? (
          <div className="p-10 text-center text-[#64748B]">
            <BarChart3 className="w-6 h-6 mx-auto mb-2 opacity-50" />
            <p className="text-sm">{t.analytics.emptyTable}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-[#DCE4F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                  <th className="py-3 px-6 text-start">{t.analytics.colLink}</th>
                  <th className="py-3 px-4 text-start">{t.analytics.colPlatform}</th>
                  <th className="py-3 px-4 w-48 text-start">{t.analytics.colShare}</th>
                  <th className="py-3 px-6 text-end">{t.analytics.colClicks}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EEF9] text-sm">
                {sortedBlocks.map((block) => {
                  const clicks = analytics.clicksByBlock[block.id] || 0;
                  const pct = Math.round((clicks / maxBlockClicks) * 100);
                  return (
                    <tr
                      key={block.id}
                      className="hover:bg-[#FFFFFF] transition-colors"
                    >
                      <td className="py-3.5 px-6 font-medium text-[#0B132B] max-w-xs truncate">
                        {block.title}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#475569] whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <PlatformIcon platform={block.platform} className="w-3.5 h-3.5" />
                          <span>{t.platforms[block.platform]}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="h-2 w-full bg-[#E6EEF9] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#2563EB] rounded-full transition-all duration-300"
                            style={{ width: `${clicks === 0 ? 0 : Math.max(6, pct)}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-6 text-end font-mono-num font-semibold text-[#0B132B]">
                        {clicks}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recent Click Log */}
      <section className="bg-[#FFFFFF] border border-[#DCE4F0] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#DCE4F0]">
          <h2 className="font-editorial text-lg font-bold text-[#0B132B]">
            {t.analytics.recentTitle}
          </h2>
        </div>

        {analytics.recentEvents.length === 0 ? (
          <div className="px-6 py-8 text-center text-xs text-[#64748B]">
            {t.analytics.emptyRecent}
          </div>
        ) : (
          <ul className="divide-y divide-[#E6EEF9]">
            {analytics.recentEvents.slice(0, 12).map((evt, idx) => (
              <li
                key={`${evt.blockId}-${evt.timestamp}-${idx}`}
                className="px-6 py-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <PlatformIcon
                    platform={evt.platform}
                    className="w-3.5 h-3.5 text-[#64748B] shrink-0"
                  />
                  <span className="font-medium text-[#0B132B] truncate">
                    {evt.blockTitle}
                  </span>
                  <span className="text-[#94A3B8]">·</span>
                  <span className="text-[#64748B] whitespace-nowrap">
                    {t.platforms[evt.platform]}
                  </span>
                </div>
                <span className="font-mono-num text-[#64748B] shrink-0">
                  {formatTime(evt.timestamp)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
