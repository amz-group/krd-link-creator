import React from 'react';
import { Check, Cloud, Copy, Plus, Trash2 } from 'lucide-react';
import { BioProfile } from '../types/bio';
import { CATEGORY_LABELS } from '../data/templates';

interface PagesManagerProps {
  pages: BioProfile[];
  activePageId: string;
  isSignedIn: boolean;
  onSelectPage: (id: string) => void;
  onCreateBlankPage: () => void;
  onDuplicatePage: (page: BioProfile) => void;
  onDeletePage: (page: BioProfile) => void;
}

export const PagesManager: React.FC<PagesManagerProps> = ({
  pages,
  activePageId,
  isSignedIn,
  onSelectPage,
  onCreateBlankPage,
  onDuplicatePage,
  onDeletePage,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            پەڕەکانم ({pages.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isSignedIn
              ? 'پەڕە بڵاوکراوەکانت لە هەژمارەکەتدا پاشەکەوت دەکرێن و لە هەموو ئامێرێکەوە دەستت پێیان دەگات.'
              : 'دەتوانیت چەندین پەڕە تاقی بکەیتەوە و بە چوونەژوورەوە بە گووگڵ بڵاویان بکەیتەوە بۆ هەمووان.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateBlankPage}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>پەڕەیەکی نوێ</span>
        </button>
      </div>

      <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
        {pages.map((page) => {
          const isActive = page.id === activePageId;
          return (
            <div
              key={page.id}
              className={`flex items-center justify-between gap-3 p-4 transition-colors ${
                isActive ? 'bg-teal-50/40' : 'hover:bg-slate-50'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectPage(page.id)}
                className="flex items-center gap-3 min-w-0 flex-1 text-right cursor-pointer"
              >
                <div className="w-11 h-11 rounded-lg overflow-hidden bg-slate-200 border border-slate-200 shrink-0">
                  {page.avatarUrl ? (
                    <img
                      src={page.avatarUrl}
                      alt={page.displayName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm font-bold text-slate-500">
                      {page.displayName.slice(0, 1) || 'ک'}
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 truncate">
                      {page.displayName || 'پەڕەی بێ ناو'}
                    </span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700">
                        <Check className="w-3.5 h-3.5" />
                        <span>چالاک</span>
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                    <span dir="ltr" className="font-latin">
                      @{page.handle}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{CATEGORY_LABELS[page.category]}</span>
                    <span aria-hidden="true">·</span>
                    {page.isCloud ? (
                      <span className="inline-flex items-center gap-1 text-teal-700 font-medium">
                        <Cloud className="w-3 h-3" />
                        <span>
                          {page.isPublished !== false ? 'بڵاوکراوەی گشتی' : 'ڕەشنووس لە هەور'}
                        </span>
                      </span>
                    ) : (
                      <span>تۆمارنەکراو (ناوخۆیی)</span>
                    )}
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onDuplicatePage(page)}
                  title="لەبەرگرتنەوەی پەڕە"
                  className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeletePage(page)}
                  disabled={pages.length <= 1 && !page.isCloud}
                  title="سڕینەوەی پەڕە"
                  className="p-2 text-slate-500 hover:text-red-600 disabled:opacity-30 rounded-lg hover:bg-red-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
