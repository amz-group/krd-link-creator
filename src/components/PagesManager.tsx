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
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5D8CA]">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[#231914]">
            {t.pages.title(pages.length)}
          </h2>
          <p className="text-xs text-[#6E5849] mt-0.5">
            {isSignedIn ? t.pages.signedInDesc : t.pages.guestDesc}
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={onCreateBlankPage}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] rounded-lg hover:bg-[#382217] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.pages.newPage}</span>
        </motion.button>
      </div>

      <div className="divide-y divide-[#EDE2D6] border border-[#E5D8CA] rounded-xl bg-white overflow-hidden">
        {pages.map((page) => {
          const isActive = page.id === activePageId;
          return (
            <div
              key={page.id}
              className={`flex items-center justify-between gap-3 p-4 transition-colors ${
                isActive ? 'bg-[#FAF4EC]' : 'hover:bg-[#FCF8F3]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectPage(page.id)}
                className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
              >
                <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#F4EBE0] border border-[#DCCEC0] shrink-0">
                  {page.avatarUrl ? (
                    <img
                      src={page.avatarUrl}
                      alt={page.displayName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm font-bold text-[#8C7362]">
                      {page.displayName.slice(0, 1) || 'K'}
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#231914] truncate">
                      {page.displayName || t.blocks.untitled}
                    </span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C4D32]">
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.pages.active}</span>
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#8C7362] mt-0.5">
                    <span dir="ltr" className="font-latin">
                      @{page.handle}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.categories[page.category]}</span>
                    <span aria-hidden="true">·</span>
                    {page.isCloud ? (
                      <span className="inline-flex items-center gap-1 text-[#5C3A28] font-medium">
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
                  className="p-2 text-[#8C7362] hover:text-[#231914] rounded-lg hover:bg-[#EFE5D8] cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeletePage(page)}
                  disabled={pages.length <= 1 && !page.isCloud}
                  title={t.blocks.delete}
                  className="p-2 text-[#8C7362] hover:text-[#991B1B] disabled:opacity-30 rounded-lg hover:bg-red-50 cursor-pointer disabled:cursor-not-allowed"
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
