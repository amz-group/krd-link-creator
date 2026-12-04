import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Crown,
  Edit3,
  Eye,
  EyeOff,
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
  'w-full px-3.5 py-2.5 text-sm bg-white border border-[#DFD7CC] rounded-xl text-[#1A1410] placeholder:text-[#9C8E82] focus:outline-none focus:border-[#1E1612] focus:ring-2 focus:ring-[#1E1612]/10 transition-colors';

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
    <div className="space-y-6 text-[#1A1410]">
      {/* Clean Menu Studio Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#EFEAE3]">
        <div className="flex items-start gap-3.5 min-w-0">
          <span className="w-10 h-10 rounded-xl bg-[#F3EAE0] text-[#8A5A32] flex items-center justify-center shrink-0">
            <UtensilsCrossed className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-bold text-[#1A1410] tracking-tight">
                {t.menuBuilder.title}
              </h2>
              <span className="text-xs font-mono-num text-[#7D6E63]">
                ·{' '}
                {activePlan === 'starter'
                  ? t.pricing.menuQuotaLabel(menuItems.length, maxMenuItems)
                  : t.menuBuilder.itemsCount(menuItems.length)}
              </span>
              {activePlan === 'starter' && menuItems.length >= maxMenuItems && (
                <button
                  type="button"
                  onClick={() =>
                    onRequireUpgrade(
                      t.pricing.upgradeForMenuLimit(maxMenuItems)
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#1E1612] hover:bg-[#32241D] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <Crown className="w-3 h-3 text-[#D4A373]" />
                  <span>{t.pricing.upgradeNowBtn}</span>
                </button>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#6B5D54] mt-1 leading-relaxed max-w-xl">
              {t.menuBuilder.subtitle}
            </p>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={handleLoadSampleMenu}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1A1410] bg-[#F3EFE9] hover:bg-[#E8E1D8] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#8A5A32]" />
          <span>{t.menuBuilder.loadSampleMenu}</span>
        </motion.button>
      </div>

      {/* Crisp Dish Composer */}
      <form
        onSubmit={handleAddItem}
        className="p-4 sm:p-5 rounded-2xl bg-[#F8F6F2] border border-[#EAE4DC] space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#1A1410]">
            {t.menuBuilder.addFormTitle}
          </span>
          <span
            dir="ltr"
            className="text-xs font-mono-num font-semibold text-[#8A5A32]"
          >
            {formatPriceLabel(price, currency)}
          </span>
        </div>

        {/* Category Quick Selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          {defaultCats.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#1E1612] text-white border-[#1E1612]'
                    : 'bg-white text-[#4A3E36] border-[#E3DBD1] hover:border-[#C7B9A8]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Dish Name, Price, Category */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5">
            <label className="block text-xs font-semibold text-[#4A3E36] mb-1">
              {t.menuBuilder.itemName}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.menuBuilder.itemNamePlaceholder}
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-[#4A3E36] mb-1">
              {t.menuBuilder.price}
            </label>
            <div className="flex items-stretch gap-1.5">
              <input
                type="text"
                dir="ltr"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder={t.menuBuilder.pricePlaceholder}
                className={`${INPUT_CLASS} font-mono-num text-left`}
              />
              <div className="inline-flex rounded-xl border border-[#DFD7CC] bg-white p-0.5 shrink-0">
                {(['IQD', 'USD'] as MenuCurrency[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCurrency(c)}
                    className={`px-2 py-1 text-[11px] font-semibold rounded-lg cursor-pointer transition-colors ${
                      currency === c
                        ? 'bg-[#1E1612] text-white'
                        : 'text-[#6B5D54] hover:text-[#1A1410]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-[#4A3E36] mb-1">
              {t.menuBuilder.category}
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder={t.menuBuilder.categoryPlaceholder}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        {/* Description & Optional Order Link */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#4A3E36] mb-1">
              {t.menuBuilder.description}
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.menuBuilder.descriptionPlaceholder}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A3E36] mb-1">
              {t.menuBuilder.orderUrl}
            </label>
            <input
              type="url"
              dir="ltr"
              value={orderUrl}
              onChange={(e) => setOrderUrl(e.target.value)}
              placeholder={t.menuBuilder.orderUrlPlaceholder}
              className={`${INPUT_CLASS} font-latin text-left`}
            />
          </div>
        </div>

        {/* Photo Upload & Submit */}
        <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1A1410] bg-white border border-[#DFD7CC] rounded-xl hover:bg-[#EFEAE3] transition-colors cursor-pointer whitespace-nowrap">
              <ImageIcon className="w-3.5 h-3.5 text-[#8A5A32]" />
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
                  className="w-10 h-10 rounded-lg object-cover border border-[#DFD7CC]"
                />
                <button
                  type="button"
                  onClick={() => setPhoto('')}
                  className="p-1 text-[#7D6E63] hover:text-[#B42318] cursor-pointer"
                  aria-label={t.menuBuilder.removePhoto}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#1E1612] hover:bg-[#32241D] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.menuBuilder.addItem}</span>
          </motion.button>
        </div>
      </form>

      {/* Category Filter Bar */}
      {existingCategories.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveFilter('__all__')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeFilter === '__all__'
                ? 'bg-[#1E1612] text-white'
                : 'bg-[#F3EFE9] text-[#5C4E44] hover:bg-[#E7E0D7]'
            }`}
          >
            {t.menuBuilder.allCategories} ({menuItems.length})
          </button>
          {existingCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveFilter(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                activeFilter === cat
                  ? 'bg-[#1E1612] text-white'
                  : 'bg-[#F3EFE9] text-[#5C4E44] hover:bg-[#E7E0D7]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Clean 2-Column Visual Dish Grid */}
      {visibleMenuItems.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="py-12 px-6 text-center border border-dashed border-[#DDD3C7] rounded-2xl bg-[#FAF8F5]"
        >
          <div className="w-11 h-11 rounded-xl bg-[#F3EFE9] text-[#8A5A32] flex items-center justify-center mx-auto mb-3">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-[#1A1410]">
            {t.menuBuilder.emptyTitle}
          </p>
          <p className="text-xs text-[#6B5D54] mt-1 mb-5 max-w-sm mx-auto">
            {t.menuBuilder.emptySubtitle}
          </p>
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={handleLoadSampleMenu}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E1612] hover:bg-[#32241D] rounded-xl transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D4A373]" />
            <span>{t.menuBuilder.loadSampleMenu}</span>
          </motion.button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AnimatePresence initial={false}>
            {visibleMenuItems.map((item) => {
              const isExpanded = expandedId === item.id;
              const globalIdx = menuItems.findIndex((m) => m.id === item.id);

              return (
                <motion.article
                  key={item.id}
                  layout="position"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className={`rounded-2xl border overflow-hidden flex flex-col transition-colors ${
                    isExpanded ? 'sm:col-span-2' : ''
                  } ${
                    !item.active
                      ? 'bg-[#FAF8F5] border-[#EAE4DC] opacity-65'
                      : item.highlight
                        ? 'bg-white border-[#D4B08A]'
                        : 'bg-white border-[#EAE4DC] hover:border-[#D5C9BC]'
                  }`}
                >
                  {/* Dish Image Header */}
                  <div className="relative h-32 bg-[#F5F1EB] border-b border-[#EFEAE3] overflow-hidden">
                    {item.thumbnailUrl ? (
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#F6F3EE] text-[#B8A594]">
                        <UtensilsCrossed className="w-7 h-7" />
                      </div>
                    )}

                    {/* Category Label Overlay */}
                    <span className="absolute top-2.5 start-2.5 px-2.5 py-0.5 text-[11px] font-semibold bg-[#16110E]/82 text-white rounded-lg backdrop-blur-xs">
                      {item.metaRight || defaultCats[0]}
                    </span>

                    {/* Popular Star Toggle */}
                    <button
                      type="button"
                      onClick={() =>
                        updateItem(item.id, { highlight: !item.highlight })
                      }
                      title={t.menuBuilder.popularLabel}
                      className="absolute top-2.5 end-2.5 p-1.5 rounded-lg bg-white/92 border border-[#EAE4DC] text-[#6B5D54] hover:text-[#1A1410] cursor-pointer"
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          item.highlight
                            ? 'fill-[#C08954] text-[#C08954]'
                            : 'text-[#8C7B70]'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Dish Content Body */}
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#1A1410] leading-snug">
                        {item.title}
                      </h3>
                      {item.metaLeft && (
                        <span
                          dir="ltr"
                          className="font-mono-num text-xs font-bold text-[#8A5A32] shrink-0"
                        >
                          {item.metaLeft}
                        </span>
                      )}
                    </div>

                    {item.subtitle && (
                      <p className="text-xs text-[#6B5D54] mt-1 line-clamp-2 leading-relaxed">
                        {item.subtitle}
                      </p>
                    )}

                    {/* Card Controls Footer */}
                    <div className="mt-auto pt-3.5 mt-3 border-t border-[#F0EBE4] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => moveItem(item.id, -1)}
                          disabled={globalIdx === 0}
                          aria-label="Move up"
                          className="p-1.5 text-[#8C7B70] hover:text-[#1A1410] disabled:opacity-25 rounded-lg hover:bg-[#F3EFE9] cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(item.id, 1)}
                          disabled={globalIdx === menuItems.length - 1}
                          aria-label="Move down"
                          className="p-1.5 text-[#8C7B70] hover:text-[#1A1410] disabled:opacity-25 rounded-lg hover:bg-[#F3EFE9] cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateItem(item.id, { active: !item.active })
                          }
                          aria-label="Toggle visibility"
                          className="p-1.5 text-[#8C7B70] hover:text-[#1A1410] rounded-lg hover:bg-[#F3EFE9] cursor-pointer"
                        >
                          {item.active ? (
                            <Eye className="w-3.5 h-3.5 text-[#5C4E44]" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : item.id)
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                            isExpanded
                              ? 'bg-[#1E1612] text-white'
                              : 'bg-[#F3EFE9] text-[#4A3E36] hover:bg-[#E7E0D7]'
                          }`}
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>{t.studio.editMode}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteItem(item.id)}
                          aria-label={t.blocks.delete}
                          className="p-1.5 text-[#B42318] hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Inline Dish Editor */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                        className="px-4 pb-4 pt-3.5 border-t border-[#EFEAE3] bg-[#FAF8F5] space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-[#4A3E36] mb-1">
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
                            <label className="block text-xs font-semibold text-[#4A3E36] mb-1">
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
                            <label className="block text-xs font-semibold text-[#4A3E36] mb-1">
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

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-[#4A3E36] mb-1">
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
                            <label className="block text-xs font-semibold text-[#4A3E36] mb-1">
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

                        <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE4DC]">
                          <div className="flex items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1A1410] bg-white border border-[#DFD7CC] rounded-xl hover:bg-[#F3EFE9] cursor-pointer whitespace-nowrap">
                              <ImageIcon className="w-3.5 h-3.5 text-[#8A5A32]" />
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
                            {item.thumbnailUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateItem(item.id, {
                                    thumbnailUrl: undefined,
                                  })
                                }
                                className="px-2.5 py-1.5 text-xs font-medium text-[#6B5D54] hover:text-[#1A1410] cursor-pointer"
                              >
                                {t.menuBuilder.removePhoto}
                              </button>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => setExpandedId(null)}
                            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1E1612] hover:bg-[#32241D] rounded-lg cursor-pointer"
                          >
                            {t.pwa.close}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
