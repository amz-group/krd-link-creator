import React from 'react';
import { BarChart3, RotateCcw } from 'lucide-react';
import { BioProfile, ProfileAnalytics } from '../types/bio';
import { PLATFORM_LABELS } from '../data/templates';
import { PlatformIcon } from './PlatformIcon';

interface AnalyticsViewProps {
  profile: BioProfile;
  analytics: ProfileAnalytics;
  onResetAnalytics: () => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  profile,
  analytics,
  onResetAnalytics,
}) => {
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
    try {
      return new Intl.DateTimeFormat('ckb-IQ', {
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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            ئامارەکانی کلیک و بینینی پەڕە
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            هەر کلیکێک کە لە پێشبینین یان لە پەڕەی گشتیدا لەسەر لینکەکانت دەکرێت، ڕاستەوخۆ لێرە تۆمار دەکرێت.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetAnalytics}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>سفرکردنەوەی ئامارەکان</span>
        </button>
      </div>

      {/* KPI Strip — Full-Width Clean Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-slate-200 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">
            کۆی بینینەکانی پەڕە
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono-num">
            {analytics.views}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            کردنەوەی پەڕەی سەربەخۆ
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">
            کۆی کلیکە تۆمارکراوەکان
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono-num">
            {totalClicks}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            لەسەر {linkBlocks.length} لینکی چالاک
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">
            ڕێژەی کلیک (CTR)
          </div>
          <div className="mt-2 text-2xl font-bold text-teal-700 font-mono-num">
            {ctr}%
          </div>
          <div className="mt-1 text-xs text-slate-500">
            بەراورد بە کۆی بینینەکان
          </div>
        </div>
      </div>

      {/* Per-Link Breakdown Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            کارایی لینکەکان بە جیا
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {sortedBlocks.length} لینک
          </span>
        </div>

        {sortedBlocks.length === 0 ? (
          <div className="p-10 text-center text-slate-500">
            <BarChart3 className="w-6 h-6 mx-auto mb-2 opacity-50" />
            <p className="text-sm">هیچ لینکێک بۆ پێوانەکردن بوونی نییە.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">ناونیشانی لینک</th>
                  <th className="py-3 px-4">سەکۆ</th>
                  <th className="py-3 px-4 w-48">ڕێژە</th>
                  <th className="py-3 px-5 text-left">ژمارەی کلیک</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sortedBlocks.map((block) => {
                  const clicks = analytics.clicksByBlock[block.id] || 0;
                  const pct = Math.round((clicks / maxBlockClicks) * 100);
                  return (
                    <tr
                      key={block.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3 px-5 font-medium text-slate-900 max-w-xs truncate">
                        {block.title}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <PlatformIcon platform={block.platform} className="w-3.5 h-3.5" />
                          <span>{PLATFORM_LABELS[block.platform]}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-teal-700 rounded-full transition-all duration-300"
                            style={{ width: `${clicks === 0 ? 0 : Math.max(6, pct)}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-5 text-left font-mono-num font-semibold text-slate-900">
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
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-900">دوایین چالاکییەکان</h2>
        </div>

        {analytics.recentEvents.length === 0 ? (
          <div className="px-5 py-8 text-center text-xs text-slate-500">
            هێشتا هیچ کلیکێک تۆمار نەکراوە. لە بەشی دروستکەر یان پەڕەی گشتیدا کلیک لەسەر یەکێک لە لینکەکانت بکە بۆ تاقیکردنەوە.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {analytics.recentEvents.slice(0, 12).map((evt, idx) => (
              <li
                key={`${evt.blockId}-${evt.timestamp}-${idx}`}
                className="px-5 py-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <PlatformIcon
                    platform={evt.platform}
                    className="w-3.5 h-3.5 text-slate-500 shrink-0"
                  />
                  <span className="font-medium text-slate-800 truncate">
                    {evt.blockTitle}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500 whitespace-nowrap">
                    {PLATFORM_LABELS[evt.platform]}
                  </span>
                </div>
                <span className="font-mono-num text-slate-500 shrink-0">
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
