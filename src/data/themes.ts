import { ThemeId } from '../types/bio';

export interface ThemeConfig {
  id: ThemeId;
  nameKu: string;
  subtitleKu: string;
  isDark: boolean;
  pageBg: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentBg: string;
  accentText: string;
  buttonFilledBg: string;
  buttonFilledText: string;
  buttonFilledHover: string;
  buttonOutlineBorder: string;
  buttonOutlineText: string;
  buttonSubtleBg: string;
  buttonSubtleText: string;
  divider: string;
  swatchPrimary: string;
  swatchSecondary: string;
  swatchAccent: string;
}

export const BIO_THEMES: Record<ThemeId, ThemeConfig> = {
  'editorial-light': {
    id: 'editorial-light',
    nameKu: 'سپیی کلاسیک',
    subtitleKu: 'پاک و ڕەسمی بۆ خاوەن کار و میدیا',
    isDark: false,
    pageBg: 'bg-[#F8F9FA]',
    cardBg: 'bg-white',
    cardBorder: 'border-slate-200/90',
    textPrimary: 'text-slate-900',
    textSecondary: 'text-slate-600',
    textMuted: 'text-slate-500',
    accentBg: 'bg-teal-700',
    accentText: 'text-teal-700',
    buttonFilledBg: 'bg-slate-900',
    buttonFilledText: 'text-white',
    buttonFilledHover: 'hover:bg-slate-800',
    buttonOutlineBorder: 'border-slate-300',
    buttonOutlineText: 'text-slate-900',
    buttonSubtleBg: 'bg-slate-100',
    buttonSubtleText: 'text-slate-900',
    divider: 'border-slate-200',
    swatchPrimary: '#FFFFFF',
    swatchSecondary: '#F1F5F9',
    swatchAccent: '#0F172A',
  },
  'broadcast-dark': {
    id: 'broadcast-dark',
    nameKu: 'ستۆدیۆی تاریک',
    subtitleKu: 'بۆ پێشکەشکاران، ڕۆژنامەنووسان و ڤیدیۆ',
    isDark: true,
    pageBg: 'bg-[#0B0F17]',
    cardBg: 'bg-[#131924]',
    cardBorder: 'border-slate-800',
    textPrimary: 'text-slate-50',
    textSecondary: 'text-slate-300',
    textMuted: 'text-slate-400',
    accentBg: 'bg-teal-500',
    accentText: 'text-teal-400',
    buttonFilledBg: 'bg-slate-100',
    buttonFilledText: 'text-slate-950',
    buttonFilledHover: 'hover:bg-white',
    buttonOutlineBorder: 'border-slate-700',
    buttonOutlineText: 'text-slate-100',
    buttonSubtleBg: 'bg-slate-800/80',
    buttonSubtleText: 'text-slate-100',
    divider: 'border-slate-800',
    swatchPrimary: '#0B0F17',
    swatchSecondary: '#131924',
    swatchAccent: '#14B8A6',
  },
  'executive-emerald': {
    id: 'executive-emerald',
    nameKu: 'زەمەردی بازرگانی',
    subtitleKu: 'متمانە و شکۆ بۆ کۆمپانیا و ڕاوێژکاران',
    isDark: true,
    pageBg: 'bg-[#081F1E]',
    cardBg: 'bg-[#0E2B2A]',
    cardBorder: 'border-teal-900/80',
    textPrimary: 'text-teal-50',
    textSecondary: 'text-teal-100/80',
    textMuted: 'text-teal-200/60',
    accentBg: 'bg-amber-400',
    accentText: 'text-amber-300',
    buttonFilledBg: 'bg-teal-50',
    buttonFilledText: 'text-[#081F1E]',
    buttonFilledHover: 'hover:bg-white',
    buttonOutlineBorder: 'border-teal-700',
    buttonOutlineText: 'text-teal-50',
    buttonSubtleBg: 'bg-teal-900/60',
    buttonSubtleText: 'text-teal-50',
    divider: 'border-teal-900',
    swatchPrimary: '#081F1E',
    swatchSecondary: '#0E2B2A',
    swatchAccent: '#FBBF24',
  },
  'studio-sand': {
    id: 'studio-sand',
    nameKu: 'بەردی گەرم',
    subtitleKu: 'گونجاو بۆ کافێ، تەلارسازی و بڕاندەکان',
    isDark: false,
    pageBg: 'bg-[#F4F1EA]',
    cardBg: 'bg-[#FAF8F4]',
    cardBorder: 'border-stone-300/80',
    textPrimary: 'text-stone-900',
    textSecondary: 'text-stone-600',
    textMuted: 'text-stone-500',
    accentBg: 'bg-stone-800',
    accentText: 'text-stone-800',
    buttonFilledBg: 'bg-stone-900',
    buttonFilledText: 'text-stone-50',
    buttonFilledHover: 'hover:bg-stone-800',
    buttonOutlineBorder: 'border-stone-400',
    buttonOutlineText: 'text-stone-900',
    buttonSubtleBg: 'bg-stone-200/80',
    buttonSubtleText: 'text-stone-900',
    divider: 'border-stone-300/70',
    swatchPrimary: '#F4F1EA',
    swatchSecondary: '#E7E2D8',
    swatchAccent: '#292524',
  },
  'newsroom-navy': {
    id: 'newsroom-navy',
    nameKu: 'شینی هەواڵ',
    subtitleKu: 'دیزاینی ژووری هەواڵ و ڕۆژنامەگەری',
    isDark: true,
    pageBg: 'bg-[#0C192C]',
    cardBg: 'bg-[#13243D]',
    cardBorder: 'border-slate-700/70',
    textPrimary: 'text-white',
    textSecondary: 'text-slate-200',
    textMuted: 'text-slate-400',
    accentBg: 'bg-sky-400',
    accentText: 'text-sky-300',
    buttonFilledBg: 'bg-white',
    buttonFilledText: 'text-[#0C192C]',
    buttonFilledHover: 'hover:bg-slate-100',
    buttonOutlineBorder: 'border-slate-500',
    buttonOutlineText: 'text-white',
    buttonSubtleBg: 'bg-slate-800/70',
    buttonSubtleText: 'text-white',
    divider: 'border-slate-700/70',
    swatchPrimary: '#0C192C',
    swatchSecondary: '#13243D',
    swatchAccent: '#38BDF8',
  },
  'minimal-ink': {
    id: 'minimal-ink',
    nameKu: 'ڕەشی مینیمال',
    subtitleKu: 'تەواو سادە و پڕۆفیشناڵ بۆ ئەجێنسی',
    isDark: true,
    pageBg: 'bg-[#111111]',
    cardBg: 'bg-[#1A1A1A]',
    cardBorder: 'border-neutral-800',
    textPrimary: 'text-neutral-50',
    textSecondary: 'text-neutral-300',
    textMuted: 'text-neutral-400',
    accentBg: 'bg-neutral-100',
    accentText: 'text-neutral-200',
    buttonFilledBg: 'bg-neutral-50',
    buttonFilledText: 'text-neutral-950',
    buttonFilledHover: 'hover:bg-neutral-200',
    buttonOutlineBorder: 'border-neutral-700',
    buttonOutlineText: 'text-neutral-100',
    buttonSubtleBg: 'bg-neutral-800',
    buttonSubtleText: 'text-neutral-100',
    divider: 'border-neutral-800',
    swatchPrimary: '#111111',
    swatchSecondary: '#1A1A1A',
    swatchAccent: '#E5E5E5',
  },
};

export const THEME_LIST: ThemeConfig[] = Object.values(BIO_THEMES);
