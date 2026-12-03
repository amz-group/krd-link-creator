import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpLeft, BadgeCheck, Globe, Search } from 'lucide-react';
import { BioProfile, ProfileCategory } from '../types/bio';
import { CATEGORY_LABELS } from '../data/templates';
import { fetchPublicDirectory } from '../services/bioService';

interface PublicDirectoryViewProps {
  onOpenPublicHandle: (handle: string) => void;
  onStartCreating: () => void;
}

type FilterCat = 'all' | ProfileCategory;

const FILTER_TABS: Array<{ id: FilterCat; label: string }> = [
  { id: 'all', label: 'هەمووی' },
  { id: 'media', label: 'میدیاکاران' },
  { id: 'business', label: 'خاوەن کار' },
  { id: 'agency', label: 'ئەجێنسی' },
  { id: 'creator', label: 'ناوەڕۆک' },
];

export const PublicDirectoryView: React.FC<PublicDirectoryViewProps> = ({
  onOpenPublicHandle,
  onStartCreating,
}) => {
  const [pages, setPages] = useState<BioProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<FilterCat>('all');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPublicDirectory(36)
      .then((res) => {
        if (!active) return;
        setPages(res);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setError('نەتوانرا لیستی پەڕە گشتییەکان بهێنرێت.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pages.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.displayName.toLowerCase().includes(q) ||
        p.handle.toLowerCase().includes(q) ||
        p.roleTitle.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
      );
    });
  }, [pages, search, category]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            پەڕە بڵاوکراوەکانی کوردلینک
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            ئەو خاوەن کار، میدیاکار و دروستکەرانەی ناوەڕۆک کە پەڕەکانیان بە شێوەی گشتی لەسەر کوردلینک بڵاوکردووەتەوە.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartCreating}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>پەڕەی خۆت بڵاوبکەرەوە</span>
          <ArrowUpLeft className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Search & Filter Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="گەڕان بەدوای ناو، پیشە، شار یان @handle..."
            className="w-full pr-10 pl-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto shrink-0">
          {FILTER_TABS.map((t) => {
            const active = category === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setCategory(t.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading Skeletons */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-44 rounded-xl bg-white border border-slate-200 p-5 animate-pulse space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-200" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-slate-200 rounded w-2/3" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                </div>
              </div>
              <div className="h-3 bg-slate-100 rounded w-full" />
              <div className="h-3 bg-slate-100 rounded w-4/5" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="p-8 bg-white border border-slate-200 rounded-xl text-center">
          <p className="text-sm text-red-600 font-medium">{error}</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filtered.length === 0 && (
        <div className="p-12 bg-white border border-dashed border-slate-300 rounded-xl text-center space-y-3">
          <Globe className="w-8 h-8 text-slate-400 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">
            {pages.length === 0
              ? 'یەکەم کەس بە کە پەڕەکەت بە شێوەی گشتی بڵاودەکەیتەوە!'
              : 'هیچ پەڕەیەک بەم گەڕانە نەدۆزرایەوە'}
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            {pages.length === 0
              ? 'بە هەژماری گووگڵ بچۆ ژوورەوە، ناونیشانی @handle ی خۆت دیاری بکە و دوگمەی بڵاوکردنەوە دابگرە بۆ ئەوەی پەڕەکەت بۆ هەمووان بەردەست بێت.'
              : 'وشەیەکی تر تاقی بکەرەوە یان فلتەرەکە بگۆڕە بۆ هەمووی.'}
          </p>
          {pages.length === 0 && (
            <button
              type="button"
              onClick={onStartCreating}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              <span>دروستکردنی یەکەم پەڕە</span>
              <ArrowUpLeft className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Populated Directory Grid */}
      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p) => (
            <button
              key={p.handle}
              type="button"
              onClick={() => onOpenPublicHandle(p.handle)}
              className="group text-right p-5 bg-white border border-slate-200 rounded-xl hover:border-teal-700/60 transition-colors flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                      {p.avatarUrl ? (
                        <img
                          src={p.avatarUrl}
                          alt={p.displayName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-sm font-bold text-slate-500">
                          {p.displayName.slice(0, 1) || 'ک'}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-bold text-slate-900 truncate">
                          {p.displayName}
                        </span>
                        {p.verified && (
                          <BadgeCheck className="w-4 h-4 text-teal-700 shrink-0" />
                        )}
                      </div>
                      <p dir="ltr" className="text-xs font-latin text-slate-500 truncate text-right">
                        @{p.handle}
                      </p>
                    </div>
                  </div>
                  <ArrowUpLeft className="w-4 h-4 text-slate-400 group-hover:text-teal-700 shrink-0 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>

                {p.roleTitle && (
                  <p className="mt-3 text-xs font-medium text-slate-800 line-clamp-1">
                    {p.roleTitle}
                  </p>
                )}
                {p.bio && (
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {p.bio}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="truncate">
                  {CATEGORY_LABELS[p.category]}
                  {p.location ? ` · ${p.location}` : ''}
                </span>
                <span className="tabular-nums shrink-0">
                  {p.blocks.filter((b) => b.active && b.type !== 'heading').length} لینک
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
