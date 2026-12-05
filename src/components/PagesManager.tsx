import React from 'react';
import { motion } from 'motion/react';
import { Check, Cloud, Copy, Plus, Trash2 } from 'lucide-react';
import { BioProfile } from '../types/bio';
import { Translations } from '../i18n/translations';

interface PagesManagerProps {
  pages: BioProfile[];
  activePageId: string;
  isSignedIn: boolean;
  t: Translations;
  onSelectPage: (id: string) => void;
  onCreateBlankPage: () => void;
  onDuplicatePage: (page: BioProfile) => void;
  onDeletePage: (page: BioProfile) => void;
}

export const PagesManager: React.FC<PagesManagerProps> = ({
  pages,
  activePageId,
  isSignedIn,
  t,
  onSelectPage,
  onCreateBlankPage,
  onDuplicatePage,
  onDeletePage,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DCE4F0]">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[#0B132B]">
            {t.pages.title(pages.length)}
          </h2>
          <p className="text-xs text-[#475569] mt-0.5">
            {isSignedIn ? t.pages.signedInDesc : t.pages.guestDesc}
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={onCreateBlankPage}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.pages.newPage}</span>
        </motion.button>
      </div>

      <div className="divide-y divide-[#E2EAF5] border border-[#DCE4F0] rounded-xl bg-white overflow-hidden">
        {pages.map((page) => {
          const isActive = page.id === activePageId;
          return (
            <div
              key={page.id}
              className={`flex items-center justify-between gap-3 p-4 transition-colors ${
                isActive ? 'bg-[#F4F7FB]' : 'hover:bg-[#FFFFFF]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectPage(page.id)}
                className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
              >
                <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#EFF6FF] border border-[#CBD5E1] shrink-0">
                  {page.avatarUrl ? (
                    <img
                      src={page.avatarUrl}
                      alt={page.displayName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm font-bold text-[#64748B]">
                      {page.displayName.slice(0, 1) || 'K'}
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#0B132B] truncate">
                      {page.displayName || t.blocks.untitled}
                    </span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B47B12]">
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.pages.active}</span>
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#64748B] mt-0.5">
                    <span dir="ltr" className="font-latin">
                      @{page.handle}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.categories[page.category]}</span>
                    <span aria-hidden="true">·</span>
                    {page.isCloud ? (
                      <span className="inline-flex items-center gap-1 text-[#2563EB] font-medium">
                        <Cloud className="w-3 h-3" />
                        <span>
                          {page.isPublished !== false
                            ? t.pages.cloudPublic
                            : t.pages.cloudDraft}
                        </span>
                      </span>
                    ) : (
                      <span>{t.pages.localOnly}</span>
                    )}
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onDuplicatePage(page)}
                  title={t.blocks.duplicate}
                  className="p-2 text-[#64748B] hover:text-[#0B132B] rounded-lg hover:bg-[#E6EEF9] cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeletePage(page)}
                  disabled={pages.length <= 1 && !page.isCloud}
                  title={t.blocks.delete}
                  className="p-2 text-[#64748B] hover:text-[#991B1B] disabled:opacity-30 rounded-lg hover:bg-red-50 cursor-pointer disabled:cursor-not-allowed"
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
