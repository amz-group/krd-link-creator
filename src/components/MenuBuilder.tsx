import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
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

interface MenuBuilderProps {
  profile: BioProfile;
  lang: AppLang;
  t: Translations;
  onChange: (updated: BioProfile) => void;
}

type MenuCurrency = 'IQD' | 'USD';

function isMenuItem(block: BioBlock): boolean {
  return (
    block.type === 'link' &&
    block.platform === 'menu' &&
    Boolean(block.metaLeft || block.metaRight)
  );
}

export const MenuBuilder: React.FC<MenuBuilderProps> = ({
  profile,
  lang,
  t,
  onChange,
}) => {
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
    if (trimmed.includes('IQD') || trimmed.includes('$') || trimmed.includes('د.ع')) {
      return trimmed;
    }
    return curr === 'USD' ? `$${trimmed}` : `${trimmed} IQD`;
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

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
                subtitle: 'Double shot specialty roast, velvety milk, house caramel',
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
                subtitle: 'Fresh espresso poured over ice and sweetened cream milk',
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

    commitMenu([...samples, ...menuItems]);
    setActiveFilter('__all__');
  };

  const handlePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoaded: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 360, 360, 0.74);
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

  const fieldInput =
    'w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCCEC0] rounded-lg text-[#231914] placeholder:text-[#A48E7B] focus:outline-none focus:border-[#5C3A28] focus:ring-2 focus:ring-[#5C3A28]/14 transition-colors';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-[#E5D8CA] flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[#231914]">
            {t.menuBuilder.title}
          </h2>
          <p className="text-xs text-[#6E5849] mt-1 leading-relaxed">
            {t.menuBuilder.subtitle}
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={handleLoadSampleMenu}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#4A2E20] bg-[#F5ECE2] hover:bg-[#EBDDCE] border border-[#DFCBB6] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#8A5630]" />
          <span>{t.menuBuilder.loadSampleMenu}</span>
        </motion.button>
      </div>

      {/* Fast Inline Add Menu Item Form */}
      <form
        onSubmit={handleAddItem}
        className="p-4 sm:p-5 rounded-xl bg-[#FAF4EC] border border-[#E5D8CA] space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#4A2E20]">
            {t.menuBuilder.addFormTitle}
          </span>
          <span className="text-[11px] font-mono-num text-[#7E6757]">
            {t.menuBuilder.itemsCount(menuItems.length)}
          </span>
        </div>

        {/* Category Quick Picker */}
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
                    ? 'bg-[#4A2E20] text-[#FFFDF9] border-[#4A2E20]'
                    : 'bg-white text-[#4A382E] border-[#DFD1C3] hover:bg-[#F3E8DC]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Row 1: Name, Price + Currency, Category */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5">
            <label className="block text-xs font-semibold text-[#4A382E] mb-1">
              {t.menuBuilder.itemName}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.menuBuilder.itemNamePlaceholder}
              className={fieldInput}
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-[#4A382E] mb-1">
              {t.menuBuilder.price}
            </label>
            <div className="flex items-stretch gap-1.5">
              <input
                type="text"
                dir="ltr"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder={t.menuBuilder.pricePlaceholder}
                className={`${fieldInput} font-mono-num text-left`}
              />
              <div className="inline-flex rounded-lg border border-[#DCCEC0] bg-white p-0.5 shrink-0">
                {(['IQD', 'USD'] as MenuCurrency[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCurrency(c)}
                    className={`px-2 py-1 text-[11px] font-semibold rounded-md cursor-pointer transition-colors ${
                      currency === c
                        ? 'bg-[#4A2E20] text-[#FFFDF9]'
                        : 'text-[#6E5849] hover:text-[#231914]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-[#4A382E] mb-1">
              {t.menuBuilder.category}
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder={t.menuBuilder.categoryPlaceholder}
              className={fieldInput}
            />
          </div>
        </div>

        {/* Row 2: Description & Optional Order Link */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#4A382E] mb-1">
              {t.menuBuilder.description}
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.menuBuilder.descriptionPlaceholder}
              className={fieldInput}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A382E] mb-1">
              {t.menuBuilder.orderUrl}
            </label>
            <input
              type="url"
              dir="ltr"
              value={orderUrl}
              onChange={(e) => setOrderUrl(e.target.value)}
              placeholder={t.menuBuilder.orderUrlPlaceholder}
              className={`${fieldInput} font-latin text-left`}
            />
          </div>
        </div>

        {/* Row 3: Optional Dish Photo + Submit */}
        <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#231914] bg-white border border-[#DCCEC0] rounded-lg hover:bg-[#F5ECE2] transition-colors cursor-pointer whitespace-nowrap">
              <ImageIcon className="w-3.5 h-3.5 text-[#7C4D32]" />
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
                  className="w-9 h-9 rounded-lg object-cover border border-[#DCCEC0]"
                />
                <button
                  type="button"
                  onClick={() => setPhoto('')}
                  className="p-1 text-[#8C7362] hover:text-[#991B1B] cursor-pointer"
                  aria-label={t.menuBuilder.removePhoto}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] hover:bg-[#382217] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.menuBuilder.addItem}</span>
          </motion.button>
        </div>
      </form>

      {/* Category Filter Bar (when menu has items) */}
      {existingCategories.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveFilter('__all__')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeFilter === '__all__'
                ? 'bg-[#231914] text-[#FFFDF9]'
                : 'bg-[#EFE6DC] text-[#523E32] hover:bg-[#E5D8CA]'
            }`}
          >
            {t.menuBuilder.allCategories} ({menuItems.length})
          </button>
          {existingCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                activeFilter === cat
                  ? 'bg-[#231914] text-[#FFFDF9]'
                  : 'bg-[#EFE6DC] text-[#523E32] hover:bg-[#E5D8CA]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Menu Items List */}
      {visibleMenuItems.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="py-12 px-6 text-center border border-dashed border-[#D5C4B2] rounded-xl bg-[#FAF5EE]"
        >
          <UtensilsCrossed className="w-7 h-7 text-[#8C7362] mx-auto mb-3" />
          <p className="text-sm font-semibold text-[#231914]">
            {t.menuBuilder.emptyTitle}
          </p>
          <p className="text-xs text-[#6E5849] mt-1 mb-4 max-w-md mx-auto">
            {t.menuBuilder.emptySubtitle}
          </p>
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={handleLoadSampleMenu}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] rounded-lg hover:bg-[#382217] transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.menuBuilder.loadSampleMenu}</span>
          </motion.button>
        </motion.div>
      ) : (
        <div className="divide-y divide-[#EDE2D6] border border-[#E5D8CA] rounded-xl bg-white overflow-hidden">
          <AnimatePresence initial={false}>
            {visibleMenuItems.map((item) => {
              const isExpanded = expandedId === item.id;
              const globalIdx = menuItems.findIndex((m) => m.id === item.id);
              return (
                <motion.div
                  key={item.id}
                  layout="position"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className={!item.active ? 'bg-[#FAF5EE] opacity-75' : 'bg-white'}
                >
                  <div className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#FCF8F3] transition-colors">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
                    >
                      {item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-lg object-cover border border-[#E5D8CA] shrink-0"
                        />
                      ) : (
                        <span className="w-11 h-11 rounded-lg bg-[#F4EBE0] text-[#5C3A28] flex items-center justify-center shrink-0">
                          <UtensilsCrossed className="w-4 h-4" />
                        </span>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#231914] truncate">
                            {item.title}
                          </span>
                          {item.metaLeft && (
                            <span
                              dir="ltr"
                              className="text-xs font-bold font-mono-num text-[#7C4D32] shrink-0"
                            >
                              {item.metaLeft}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[#8C7362] truncate mt-0.5">
                          <span>{item.metaRight || defaultCats[0]}</span>
                          {item.highlight && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#9A5B13] font-medium">
                                {t.menuBuilder.popularLabel}
                              </span>
                            </>
                          )}
                          {!item.active && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{t.blocks.hiddenLabel}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          updateItem(item.id, { highlight: !item.highlight })
                        }
                        title={t.menuBuilder.popularLabel}
                        className="p-1.5 text-[#8C7362] hover:text-[#9A5B13] rounded-md hover:bg-[#F4EBE0] cursor-pointer"
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            item.highlight
                              ? 'fill-[#C28E5C] text-[#9A5B13]'
                              : ''
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(item.id, -1)}
                        disabled={globalIdx === 0}
                        aria-label="Move up"
                        className="p-1.5 text-[#8C7362] hover:text-[#231914] disabled:opacity-30 rounded-md hover:bg-[#F4EBE0] cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(item.id, 1)}
                        disabled={globalIdx === menuItems.length - 1}
                        aria-label="Move down"
                        className="p-1.5 text-[#8C7362] hover:text-[#231914] disabled:opacity-30 rounded-md hover:bg-[#F4EBE0] cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateItem(item.id, { active: !item.active })
                        }
                        aria-label="Toggle visibility"
                        className="p-1.5 text-[#8C7362] hover:text-[#231914] rounded-md hover:bg-[#F4EBE0] cursor-pointer"
                      >
                        {item.active ? (
                          <Eye className="w-3.5 h-3.5 text-[#5C3A28]" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : item.id)
                        }
                        aria-label="Edit item"
                        className="p-1.5 text-[#8C7362] hover:text-[#231914] rounded-md hover:bg-[#F4EBE0] cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="px-4 pb-4 pt-3.5 border-t border-[#EFE5D8] bg-[#FAF5EE] space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-[#4A382E] mb-1">
                              {t.menuBuilder.itemName}
                            </label>
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) =>
                                updateItem(item.id, { title: e.target.value })
                              }
                              className={fieldInput}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#4A382E] mb-1">
                              {t.menuBuilder.price}
                            </label>
                            <input
                              type="text"
                              dir="ltr"
                              value={item.metaLeft || ''}
                              onChange={(e) =>
                                updateItem(item.id, { metaLeft: e.target.value })
                              }
                              className={`${fieldInput} font-mono-num text-left`}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#4A382E] mb-1">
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
                              className={fieldInput}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-[#4A382E] mb-1">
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
                              className={fieldInput}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#4A382E] mb-1">
                              {t.menuBuilder.orderUrl}
                            </label>
                            <input
                              type="url"
                              dir="ltr"
                              value={item.url}
                              onChange={(e) =>
                                updateItem(item.id, { url: e.target.value })
                              }
                              className={`${fieldInput} font-latin text-left`}
                            />
                          </div>
                        </div>

                        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6D9CB]">
                          <div className="flex items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#231914] bg-white border border-[#DCCEC0] rounded-lg hover:bg-[#F5ECE2] cursor-pointer whitespace-nowrap">
                              <ImageIcon className="w-3.5 h-3.5 text-[#7C4D32]" />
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
                                className="px-2.5 py-1.5 text-xs text-[#6E5849] hover:text-[#231914] cursor-pointer"
                              >
                                {t.menuBuilder.removePhoto}
                              </button>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => deleteItem(item.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#991B1B] hover:text-[#7F1D1D] rounded-md hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{t.blocks.delete}</span>
                          </button>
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
