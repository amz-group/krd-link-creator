import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Crown,
  Image as ImageIcon,
  Plus,
  Sparkles,
  Star,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { BioBlock, BioProfile } from '../types/bio';
import { compressImageFile } from '../services/bioService';
import { ASSET_PATHS } from '../data/templates';
import { AppLang, Translations } from '../i18n/translations';
import { PLAN_LIMITS, PlanTierId } from '../services/paymentService';

interface MenuBuilderProps {
  profile: BioProfile;
  activePlan: PlanTierId;
  lang: AppLang;
  t: Translations;
  onChange: (updated: BioProfile) => void;
  onRequireUpgrade: (reason: string) => void;
}

type MenuCurrency = 'IQD' | 'USD';

function isMenuItem(block: BioBlock): boolean {
  return (
    block.type === 'link' &&
    block.platform === 'menu' &&
    Boolean(block.metaLeft || block.metaRight)
  );
}

const INPUT_CLASS =
  'w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0B132B] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB] transition-colors';

export const MenuBuilder: React.FC<MenuBuilderProps> = ({
  profile,
  activePlan,
  lang,
  t,
  onChange,
  onRequireUpgrade,
}) => {
  const maxMenuItems = PLAN_LIMITS[activePlan].maxMenuItems;
  const defaultCats = t.menuBuilder.defaultCategories;
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState<MenuCurrency>('IQD');
  const [category, setCategory] = useState(defaultCats[0]);
  const [description, setDescription] = useState('');
  const [orderUrl, setOrderUrl] = useState('');
  const [photo, setPhoto] = useState<string>('');
  const [showMoreFields, setShowMoreFields] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>('__all__');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const nonMenuBlocks = useMemo(
    () => profile.blocks.filter((b) => !isMenuItem(b)),
    [profile.blocks]
  );
  const menuItems = useMemo(
    () => profile.blocks.filter((b) => isMenuItem(b)),
    [profile.blocks]
  );

  const existingCategories = useMemo(() => {
    const set = new Set<string>();
    menuItems.forEach((m) => {
      if (m.metaRight?.trim()) set.add(m.metaRight.trim());
    });
    return Array.from(set);
  }, [menuItems]);

  const visibleMenuItems = useMemo(() => {
    if (activeFilter === '__all__') return menuItems;
    return menuItems.filter((m) => (m.metaRight || '').trim() === activeFilter);
  }, [menuItems, activeFilter]);

  const commitMenu = (nextMenu: BioBlock[]) => {
    onChange({
      ...profile,
      blocks: [...nonMenuBlocks, ...nextMenu],
      updatedAt: new Date().toISOString(),
    });
  };

  const formatPriceLabel = (rawPrice: string, curr: MenuCurrency): string => {
    const trimmed = rawPrice.trim();
    if (!trimmed) return curr === 'IQD' ? '5,000 IQD' : '$4.00';
    if (
      trimmed.includes('IQD') ||
      trimmed.includes('$') ||
      trimmed.includes('د.ع')
    ) {
      return trimmed;
    }
    return curr === 'USD' ? `$${trimmed}` : `${trimmed} IQD`;
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (menuItems.length >= maxMenuItems) {
      onRequireUpgrade(t.pricing.upgradeForMenuLimit(maxMenuItems));
      return;
    }

    const id = `menu-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const newItem: BioBlock = {
      id,
      type: 'link',
      platform: 'menu',
      title: name.trim(),
      subtitle: description.trim(),
      url: orderUrl.trim(),
      metaLeft: formatPriceLabel(price, currency),
      metaRight: category.trim() || defaultCats[0],
      thumbnailUrl: photo || undefined,
      active: true,
      highlight: false,
    };

    commitMenu([newItem, ...menuItems]);
    setName('');
    setPrice('');
    setDescription('');
    setOrderUrl('');
    setPhoto('');
  };

  const handleLoadSampleMenu = () => {
    const now = Date.now();
    const samples: BioBlock[] =
      lang === 'ku'
        ? [
            {
              id: `menu-${now}-1`,
              type: 'link',
              platform: 'menu',
              title: 'ئیسپریسۆ لاتێی کارامێڵ',
              subtitle: 'ئیسپریسۆی دوو شۆت، شیری گەرم و سۆسی کارامێڵی تایبەت',
              metaLeft: '5,500 IQD',
              metaRight: defaultCats[0],
              url: '',
              thumbnailUrl: ASSET_PATHS.coverArtisanCafe,
              active: true,
              highlight: true,
            },
            {
              id: `menu-${now}-2`,
              type: 'link',
              platform: 'menu',
              title: 'ئایس سپانیش لاتێ',
              subtitle: 'قاوەی برژاوی تازە لەگەڵ سەهۆڵ و شیری خەست',
              metaLeft: '6,000 IQD',
              metaRight: defaultCats[1],
              url: '',
              active: true,
              highlight: false,
            },
            {
              id: `menu-${now}-3`,
              type: 'link',
              platform: 'menu',
              title: 'چیزکەیکی فستق',
              subtitle: 'شیرینی ڕۆژانە بە کرێمی فستقی سروشتی',
              metaLeft: '7,000 IQD',
              metaRight: defaultCats[3],
              url: '',
              active: true,
              highlight: true,
            },
          ]
        : lang === 'ar'
          ? [
              {
                id: `menu-${now}-1`,
                type: 'link',
                platform: 'menu',
                title: 'إسبريسو لاتيه بالكراميل',
                subtitle: 'دبل شوت إسبريسو مع حليب مبخر وصلصة كراميل محمّص',
                metaLeft: '5,500 IQD',
                metaRight: defaultCats[0],
                url: '',
                thumbnailUrl: ASSET_PATHS.coverArtisanCafe,
                active: true,
                highlight: true,
              },
              {
                id: `menu-${now}-2`,
                type: 'link',
                platform: 'menu',
                title: 'آيس سبانيش لاتيه',
                subtitle: 'قهوة مختصة طازجة مع الثلج والحليب المكثف',
                metaLeft: '6,000 IQD',
                metaRight: defaultCats[1],
                url: '',
                active: true,
                highlight: false,
              },
              {
                id: `menu-${now}-3`,
                type: 'link',
                platform: 'menu',
                title: 'تشيز كيك الفستق',
                subtitle: 'يُحضّر يومياً مع كريمة الفستق الطبيعي',
                metaLeft: '7,000 IQD',
                metaRight: defaultCats[3],
                url: '',
                active: true,
                highlight: true,
              },
            ]
          : [
              {
                id: `menu-${now}-1`,
                type: 'link',
                platform: 'menu',
                title: 'Roasted Caramel Espresso Latte',
                subtitle:
                  'Double shot specialty roast, velvety milk, house caramel',
                metaLeft: '5,500 IQD',
                metaRight: defaultCats[0],
                url: '',
                thumbnailUrl: ASSET_PATHS.coverArtisanCafe,
                active: true,
                highlight: true,
              },
              {
                id: `menu-${now}-2`,
                type: 'link',
                platform: 'menu',
                title: 'Iced Spanish Latte',
                subtitle:
                  'Fresh espresso poured over ice and sweetened cream milk',
                metaLeft: '6,000 IQD',
                metaRight: defaultCats[1],
                url: '',
                active: true,
                highlight: false,
              },
              {
                id: `menu-${now}-3`,
                type: 'link',
                platform: 'menu',
                title: 'Pistachio Cheesecake',
                subtitle: 'Baked daily with roasted pistachio cream glaze',
                metaLeft: '7,000 IQD',
                metaRight: defaultCats[3],
                url: '',
                active: true,
                highlight: true,
              },
            ];

    const remainingSlots = maxMenuItems - menuItems.length;
    if (remainingSlots <= 0) {
      onRequireUpgrade(t.pricing.upgradeForMenuLimit(maxMenuItems));
      return;
    }
    commitMenu([...samples.slice(0, remainingSlots), ...menuItems]);
    setActiveFilter('__all__');
  };

  const handlePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoaded: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 480, 320, 0.76);
      onLoaded(compressed);
    } catch {
      // Ignore invalid image
    }
    e.target.value = '';
  };

  const updateItem = (id: string, patch: Partial<BioBlock>) => {
    commitMenu(menuItems.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const moveItem = (id: string, direction: -1 | 1) => {
    const idx = menuItems.findIndex((m) => m.id === id);
    const target = idx + direction;
    if (idx < 0 || target < 0 || target >= menuItems.length) return;
    const next = [...menuItems];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    commitMenu(next);
  };

  const deleteItem = (id: string) => {
    commitMenu(menuItems.filter((m) => m.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  return (
    <div className="space-y-6 text-[#0B132B]">
      {/* Classic Minimal Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5 flex-wrap">
          <h2 className="text-lg font-bold text-[#0B132B] tracking-tight">
            {t.menuBuilder.title}
          </h2>
          <span className="text-xs font-mono-num text-[#64748B]">
            {activePlan === 'starter'
              ? t.pricing.menuQuotaLabel(menuItems.length, maxMenuItems)
              : menuItems.length}
          </span>
          {activePlan === 'starter' && menuItems.length >= maxMenuItems && (
            <button
              type="button"
              onClick={() =>
                onRequireUpgrade(t.pricing.upgradeForMenuLimit(maxMenuItems))
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-md cursor-pointer"
            >
              <Crown className="w-3 h-3 text-[#EAB308]" />
              <span>{t.pricing.upgradeNowBtn}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleLoadSampleMenu}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#475569] hover:text-[#0B132B] bg-[#F1F5FB] hover:bg-[#E6ECF5] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#B47B12]" />
          <span>{t.menuBuilder.loadSampleMenu}</span>
        </button>
      </div>

      {/* Fast Classic 1-Line Dish Composer */}
      <form onSubmit={handleAddItem} className="space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-[1.3fr_0.9fr_auto] gap-2">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.menuBuilder.itemNamePlaceholder}
            className={INPUT_CLASS}
          />

          <div className="flex items-stretch gap-1.5">
            <input
              type="text"
              dir="ltr"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder={t.menuBuilder.pricePlaceholder}
              className={`${INPUT_CLASS} font-mono-num text-left`}
            />
            <div className="inline-flex rounded-lg border border-[#CBD5E1] bg-white p-0.5 shrink-0">
              {(['IQD', 'USD'] as MenuCurrency[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`px-2 py-1 text-[11px] font-semibold rounded-md cursor-pointer transition-colors ${
                    currency === c
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#64748B] hover:text-[#0B132B]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.menuBuilder.addItem}</span>
          </button>
        </div>

        {/* Quiet Category Chips + Optional Photo/Details Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            {defaultCats.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#475569] hover:bg-[#EFF4FC]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowMoreFields((v) => !v)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B47B12] hover:text-[#925E0A] cursor-pointer whitespace-nowrap"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>{t.menuBuilder.uploadPhoto}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                showMoreFields ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {/* Optional Collapsible Photo & Description Drawer */}
        <AnimatePresence initial={false}>
          {showMoreFields && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.14 }}
              className="overflow-hidden"
            >
              <div className="pt-2 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder={t.menuBuilder.categoryPlaceholder}
                    className={`${INPUT_CLASS} text-xs`}
                  />
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t.menuBuilder.descriptionPlaceholder}
                    className={`${INPUT_CLASS} text-xs`}
                  />
                  <input
                    type="url"
                    dir="ltr"
                    value={orderUrl}
                    onChange={(e) => setOrderUrl(e.target.value)}
                    placeholder={t.menuBuilder.orderUrlPlaceholder}
                    className={`${INPUT_CLASS} text-xs font-latin text-left`}
                  />
                </div>
                <div className="flex items-center gap-2.5">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B132B] bg-white border border-[#CBD5E1] rounded-lg hover:bg-[#EFF4FC] cursor-pointer">
                    <ImageIcon className="w-3.5 h-3.5 text-[#B47B12]" />
                    <span>{t.menuBuilder.uploadPhoto}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handlePhotoUpload(e, setPhoto)}
                      className="hidden"
                    />
                  </label>
                  {photo && (
                    <div className="flex items-center gap-2">
                      <img
                        src={photo}
                        alt="Preview"
                        className="w-8 h-8 rounded-md object-cover border border-[#CBD5E1]"
                      />
                      <button
                        type="button"
                        onClick={() => setPhoto('')}
                        className="p-1 text-[#64748B] hover:text-[#B42318] cursor-pointer"
                        aria-label={t.menuBuilder.removePhoto}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {/* Category Filter Strip */}
      {existingCategories.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#E6ECF5] pb-3">
          <button
            type="button"
            onClick={() => setActiveFilter('__all__')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeFilter === '__all__'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#475569] hover:bg-[#EFF4FC]'
            }`}
          >
            {t.menuBuilder.allCategories} ({menuItems.length})
          </button>
          {existingCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveFilter(cat)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeFilter === cat
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#475569] hover:bg-[#EFF4FC]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Classic Hairline Menu Ledger */}
      {visibleMenuItems.length === 0 ? (
        <div className="py-12 px-6 text-center border border-dashed border-[#CBD5E1] rounded-xl bg-[#F8FAFC]">
          <UtensilsCrossed className="w-5 h-5 text-[#B47B12] mx-auto mb-2.5" />
          <p className="text-sm font-semibold text-[#0B132B]">
            {t.menuBuilder.emptyTitle}
          </p>
          <p className="text-xs text-[#64748B] mt-1 mb-4 max-w-xs mx-auto">
            {t.menuBuilder.emptySubtitle}
          </p>
          <button
            type="button"
            onClick={handleLoadSampleMenu}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#EAB308]" />
            <span>{t.menuBuilder.loadSampleMenu}</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E6ECF5] border-t border-[#E6ECF5]">
          <AnimatePresence initial={false}>
            {visibleMenuItems.map((item) => {
              const isExpanded = expandedId === item.id;
              const globalIdx = menuItems.findIndex((m) => m.id === item.id);

              return (
                <motion.div
                  key={item.id}
                  layout="position"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className={!item.active ? 'opacity-55' : ''}
                >
                  {/* Clean Classic Menu Row */}
                  <div className="flex items-center justify-between gap-3 py-3">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : item.id)
                      }
                      className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#EFF4FC] border border-[#E2E8F0] flex items-center justify-center shrink-0">
                        {item.thumbnailUrl ? (
                          <img
                            src={item.thumbnailUrl}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <UtensilsCrossed className="w-4 h-4 text-[#94A3B8]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-medium text-[#0B132B] truncate">
                            {item.title}
                          </span>
                          {item.highlight && (
                            <Star className="w-3 h-3 fill-[#D4AF37] text-[#D4AF37] shrink-0" />
                          )}
                        </div>
                        <div className="text-[11px] text-[#64748B] truncate">
                          {item.metaRight || defaultCats[0]}
                          {item.subtitle ? ` · ${item.subtitle}` : ''}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {item.metaLeft && (
                        <span
                          dir="ltr"
                          className="font-mono-num text-xs font-semibold text-[#0B132B]"
                        >
                          {item.metaLeft}
                        </span>
                      )}

                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.active}
                        aria-label="Toggle visibility"
                        onClick={() =>
                          updateItem(item.id, { active: !item.active })
                        }
                        className={`w-8 h-4.5 rounded-full transition-colors relative cursor-pointer ${
                          item.active ? 'bg-[#2563EB]' : 'bg-[#CBD5E1]'
                        }`}
                      >
                        <span
                          className={`block w-3.5 h-3.5 rounded-full bg-white transition-all absolute top-[2px] ${
                            item.active ? 'end-[2px]' : 'start-[2px]'
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : item.id)
                        }
                        aria-label="Edit item"
                        className="p-1 text-[#64748B] hover:text-[#0B132B] rounded-md hover:bg-[#EFF4FC] cursor-pointer"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            isExpanded ? 'rotate-180 text-[#0B132B]' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Clean Inline Edit Drawer */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.14 }}
                        className="overflow-hidden"
                      >
                        <div className="mb-3 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-medium text-[#475569] mb-1">
                                {t.menuBuilder.itemName}
                              </label>
                              <input
                                type="text"
                                value={item.title}
                                onChange={(e) =>
                                  updateItem(item.id, { title: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-[#475569] mb-1">
                                {t.menuBuilder.price}
                              </label>
                              <input
                                type="text"
                                dir="ltr"
                                value={item.metaLeft || ''}
                                onChange={(e) =>
                                  updateItem(item.id, {
                                    metaLeft: e.target.value,
                                  })
                                }
                                className={`${INPUT_CLASS} font-mono-num text-left`}
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-[#475569] mb-1">
                                {t.menuBuilder.category}
                              </label>
                              <input
                                type="text"
                                value={item.metaRight || ''}
                                onChange={(e) =>
                                  updateItem(item.id, {
                                    metaRight: e.target.value,
                                  })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-medium text-[#475569] mb-1">
                                {t.menuBuilder.description}
                              </label>
                              <input
                                type="text"
                                value={item.subtitle || ''}
                                onChange={(e) =>
                                  updateItem(item.id, {
                                    subtitle: e.target.value,
                                  })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-[#475569] mb-1">
                                {t.menuBuilder.orderUrl}
                              </label>
                              <input
                                type="url"
                                dir="ltr"
                                value={item.url}
                                onChange={(e) =>
                                  updateItem(item.id, { url: e.target.value })
                                }
                                className={`${INPUT_CLASS} font-latin text-left`}
                              />
                            </div>
                          </div>

                          <div className="pt-2.5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => moveItem(item.id, -1)}
                                disabled={globalIdx === 0}
                                aria-label="Move up"
                                className="p-1.5 text-[#475569] hover:text-[#0B132B] disabled:opacity-30 rounded-md hover:bg-[#E6ECF5] cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveItem(item.id, 1)}
                                disabled={globalIdx === menuItems.length - 1}
                                aria-label="Move down"
                                className="p-1.5 text-[#475569] hover:text-[#0B132B] disabled:opacity-30 rounded-md hover:bg-[#E6ECF5] cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateItem(item.id, {
                                    highlight: !item.highlight,
                                  })
                                }
                                className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${
                                  item.highlight
                                    ? 'bg-[#2563EB] text-[#FACC15]'
                                    : 'text-[#475569] hover:bg-[#E6ECF5]'
                                }`}
                              >
                                <Star
                                  className={`w-3 h-3 ${
                                    item.highlight ? 'fill-[#EAB308]' : ''
                                  }`}
                                />
                                <span>{t.menuBuilder.popularLabel}</span>
                              </button>
                              <label className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#475569] hover:text-[#0B132B] rounded-md hover:bg-[#E6ECF5] cursor-pointer">
                                <ImageIcon className="w-3.5 h-3.5 text-[#B47B12]" />
                                <span>{t.menuBuilder.uploadPhoto}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) =>
                                    void handlePhotoUpload(e, (url) =>
                                      updateItem(item.id, { thumbnailUrl: url })
                                    )
                                  }
                                  className="hidden"
                                />
                              </label>
                            </div>

                            <button
                              type="button"
                              onClick={() => deleteItem(item.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#B42318] hover:bg-red-50 rounded-md cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{t.blocks.delete}</span>
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
