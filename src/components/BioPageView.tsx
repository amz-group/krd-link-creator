import React, { useState } from 'react';
import {
  ArrowUpLeft,
  ArrowUpRight,
  BadgeCheck,
  Clock,
  Contact,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
} from 'lucide-react';
import { BioBlock, BioProfile } from '../types/bio';
import { BIO_THEMES } from '../data/themes';
import { downloadVCard, normalizeUrl } from '../utils/share';
import { PlatformIcon } from './PlatformIcon';
import { AppLang, LANG_META, Translations } from '../i18n/translations';

interface BioPageViewProps {
  profile: BioProfile;
  mode: 'preview' | 'standalone';
  lang: AppLang;
  t: Translations;
  hideFooter?: boolean;
  onBlockClick?: (block: BioBlock) => void;
  onShareClick?: () => void;
}

export const BioPageView: React.FC<BioPageViewProps> = ({
  profile,
  mode,
  lang,
  t,
  hideFooter = false,
  onBlockClick,
  onShareClick,
}) => {
  const theme = BIO_THEMES[profile.themeId] || BIO_THEMES['academic-ivory'];
  const dir = LANG_META[lang].dir;
  const isRtl = dir === 'rtl';
  const ArrowIcon = isRtl ? ArrowUpLeft : ArrowUpRight;

  const [avatarError, setAvatarError] = useState(false);
  const [coverError, setCoverError] = useState(false);
  const [brokenThumbs, setBrokenThumbs] = useState<Record<string, boolean>>({});
  const [copiedNotice, setCopiedNotice] = useState(false);

  const radiusClass =
    profile.buttonRadius === 'sharp'
      ? 'rounded-md'
      : profile.buttonRadius === 'pill'
        ? 'rounded-full'
        : 'rounded-xl';

  const cardRadiusClass =
    profile.buttonRadius === 'sharp' ? 'rounded-md' : 'rounded-xl';

  const getButtonSurface = (highlight?: boolean) => {
    if (highlight) {
      return `${theme.buttonFilledBg} ${theme.buttonFilledText} ${theme.buttonFilledHover} border border-transparent`;
    }
    if (profile.buttonVariant === 'filled') {
      return `${theme.buttonFilledBg} ${theme.buttonFilledText} ${theme.buttonFilledHover} border border-transparent`;
    }
    if (profile.buttonVariant === 'outline') {
      return `bg-transparent ${theme.buttonOutlineBorder} ${theme.buttonOutlineText} border hover:opacity-85`;
    }
    return `${theme.buttonSubtleBg} ${theme.buttonSubtleText} border border-transparent hover:opacity-90`;
  };

  const activeBlocks = profile.blocks.filter((b) => b.active);

  const handleLinkInteraction = (
    e: React.MouseEvent<HTMLAnchorElement>,
    block: BioBlock
  ) => {
    if (onBlockClick) {
      onBlockClick(block);
    }
    if (mode === 'preview') {
      e.preventDefault();
    }
  };

  const handleShareTrigger = () => {
    if (onShareClick) {
      onShareClick();
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setCopiedNotice(true);
    window.setTimeout(() => setCopiedNotice(false), 1800);
  };

  const initials = profile.displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('');

  const quickActions = [
    profile.quickContact.phone
      ? {
          id: 'phone',
          label: t.publicPage.call,
          href: `tel:${profile.quickContact.phone.replace(/\s+/g, '')}`,
          icon: <Phone className="w-4 h-4" />,
        }
      : null,
    profile.quickContact.whatsapp
      ? {
          id: 'whatsapp',
          label: t.publicPage.whatsapp,
          href: `https://wa.me/${profile.quickContact.whatsapp.replace(/[^0-9]/g, '')}`,
          icon: <MessageCircle className="w-4 h-4" />,
        }
      : null,
    profile.quickContact.email
      ? {
          id: 'email',
          label: t.publicPage.email,
          href: `mailto:${profile.quickContact.email}`,
          icon: <Mail className="w-4 h-4" />,
        }
      : null,
    profile.quickContact.mapUrl
      ? {
          id: 'maps',
          label: t.publicPage.location,
          href: normalizeUrl(profile.quickContact.mapUrl),
          icon: <MapPin className="w-4 h-4" />,
        }
      : null,
  ].filter(Boolean) as Array<{
    id: string;
    label: string;
    href: string;
    icon: React.ReactNode;
  }>;

  return (
    <div
      className={`w-full min-h-full ${theme.pageBg} ${theme.textPrimary} transition-colors duration-200`}
      dir={dir}
    >
      <div
        className={`mx-auto w-full ${
          mode === 'standalone' ? 'max-w-[520px] pb-16' : 'pb-10'
        }`}
      >
        {/* Cover Image */}
        {profile.showCover && (
          <div className="relative w-full h-36 sm:h-40 overflow-hidden bg-slate-800">
            {profile.coverUrl && !coverError ? (
              <img
                src={profile.coverUrl}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                onError={() => setCoverError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-teal-950" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
            <button
              type="button"
              onClick={handleShareTrigger}
              aria-label={t.publicPage.share}
              className="absolute top-3 end-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/50 backdrop-blur-sm text-white text-xs font-medium hover:bg-black/70 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedNotice ? t.publicPage.copied : t.publicPage.share}</span>
            </button>
          </div>
        )}

        {/* Profile Header */}
        <div
          className={`px-5 ${
            profile.showCover ? '-mt-11 relative z-10' : 'pt-7'
          }`}
        >
          <div className="flex items-end justify-between gap-4">
            <div
              className={`w-22 h-22 rounded-2xl overflow-hidden border-2 shrink-0 ${
                theme.isDark ? 'border-slate-900 bg-slate-800' : 'border-white bg-slate-200'
              } shadow-sm`}
            >
              {profile.avatarUrl && !avatarError ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xl font-bold text-slate-500">
                  {initials || 'K'}
                </div>
              )}
            </div>

            {!profile.showCover && (
              <button
                type="button"
                onClick={handleShareTrigger}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${theme.cardBorder} ${theme.textSecondary} hover:opacity-80`}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copiedNotice ? t.publicPage.copied : t.publicPage.share}</span>
              </button>
            )}
          </div>

          {/* Name & Verified */}
          <div className="mt-4">
            <div className="flex items-center gap-1.5">
              <h1
                className={`tracking-tight leading-snug ${
                  profile.themeId === 'academic-ivory'
                    ? 'font-editorial text-2xl font-bold'
                    : 'text-xl font-bold'
                }`}
              >
                {profile.displayName || t.profile.displayName}
              </h1>
              {profile.verified && (
                <BadgeCheck
                  className={`w-5 h-5 shrink-0 ${theme.accentText}`}
                  aria-label="Verified"
                />
              )}
            </div>

            {profile.roleTitle && (
              <p className={`mt-1 text-sm font-medium ${theme.textSecondary}`}>
                {profile.roleTitle}
              </p>
            )}

            {/* Clean Unboxed Metadata */}
            <div
              className={`mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs ${theme.textMuted}`}
            >
              <span>{t.categories[profile.category]}</span>
              {profile.location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{profile.location}</span>
                </>
              )}
              {profile.handle && (
                <>
                  <span aria-hidden="true">·</span>
                  <span dir="ltr" className="font-latin">
                    @{profile.handle}
                  </span>
                </>
              )}
            </div>

            {profile.bio && (
              <p
                className={`mt-3 text-sm leading-relaxed ${theme.textSecondary}`}
              >
                {profile.bio}
              </p>
            )}
          </div>

          {/* Quick Contact & Save Contact Row */}
          {(quickActions.length > 0 || profile.showVCard) && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {quickActions.map((act) => (
                <a
                  key={act.id}
                  href={act.href}
                  target={act.id === 'whatsapp' || act.id === 'maps' ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (mode === 'preview') e.preventDefault();
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium border transition-colors whitespace-nowrap ${cardRadiusClass} ${theme.cardBg} ${theme.cardBorder} ${theme.textPrimary} hover:opacity-85`}
                >
                  {act.icon}
                  <span>{act.label}</span>
                </a>
              ))}

              {profile.showVCard && (
                <button
                  type="button"
                  onClick={() => downloadVCard(profile)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${cardRadiusClass} ${theme.cardBg} ${theme.cardBorder} ${theme.textPrimary} hover:opacity-85`}
                >
                  <Contact className="w-4 h-4" />
                  <span>{t.publicPage.saveContact}</span>
                </button>
              )}
            </div>
          )}

          {/* Hairline Divider */}
          <div className={`my-5 border-t ${theme.divider}`} />

          {/* Blocks List */}
          <div className="space-y-3">
            {activeBlocks.length === 0 ? (
              <div
                className={`p-6 text-center border border-dashed ${cardRadiusClass} ${theme.cardBorder} ${theme.textMuted}`}
              >
                <p className="text-sm">{t.publicPage.noLinksYet}</p>
              </div>
            ) : (
              activeBlocks.map((block) => {
                if (block.type === 'heading') {
                  return (
                    <div key={block.id} className="pt-3 pb-1">
                      <h2
                        className={`text-xs font-semibold tracking-normal ${theme.textMuted}`}
                      >
                        {block.title}
                      </h2>
                    </div>
                  );
                }

                if (block.type === 'business_info') {
                  return (
                    <a
                      key={block.id}
                      href={normalizeUrl(block.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => handleLinkInteraction(e, block)}
                      className={`block p-4 border transition-opacity hover:opacity-90 ${cardRadiusClass} ${theme.cardBg} ${theme.cardBorder}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 text-start">
                          <div className="flex items-center gap-2 text-sm font-semibold">
                            <Clock className={`w-4 h-4 shrink-0 ${theme.accentText}`} />
                            <span className="truncate">{block.title}</span>
                          </div>
                          {block.subtitle && (
                            <p className={`mt-1 text-xs leading-relaxed ${theme.textSecondary}`}>
                              {block.subtitle}
                            </p>
                          )}
                        </div>
                        <ArrowIcon className={`w-4 h-4 shrink-0 mt-0.5 ${theme.textMuted}`} />
                      </div>
                      {(block.metaLeft || block.metaRight) && (
                        <div
                          className={`mt-3 pt-2.5 border-t ${theme.divider} flex items-center justify-between gap-2 text-xs ${theme.textMuted}`}
                        >
                          <span className="tabular-nums">{block.metaLeft}</span>
                          <span>{block.metaRight}</span>
                        </div>
                      )}
                    </a>
                  );
                }

                if (block.type === 'featured') {
                  const thumbBroken = brokenThumbs[block.id];
                  return (
                    <a
                      key={block.id}
                      href={normalizeUrl(block.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => handleLinkInteraction(e, block)}
                      className={`block overflow-hidden border transition-transform duration-200 hover:-translate-y-0.5 ${cardRadiusClass} ${theme.cardBg} ${theme.cardBorder}`}
                    >
                      <div className="relative aspect-[16/9] w-full bg-slate-900 overflow-hidden">
                        {block.thumbnailUrl && !thumbBroken ? (
                          <img
                            src={block.thumbnailUrl}
                            alt={block.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenThumbs((prev) => ({
                                ...prev,
                                [block.id]: true,
                              }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-slate-800 to-teal-950 flex items-center justify-center text-slate-300">
                            <PlatformIcon platform={block.platform} className="w-8 h-8 opacity-60" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                        <div className="absolute bottom-3 inset-x-3 text-white text-start">
                          {block.kicker && (
                            <p className="text-[11px] font-medium text-white/80 mb-0.5">
                              {block.kicker}
                            </p>
                          )}
                          <p className="text-sm font-bold leading-snug line-clamp-2">
                            {block.title}
                          </p>
                        </div>
                      </div>
                      {block.subtitle && (
                        <div className="px-4 py-3 flex items-center justify-between gap-3">
                          <span className={`text-xs truncate ${theme.textSecondary}`}>
                            {block.subtitle}
                          </span>
                          <ArrowIcon className={`w-4 h-4 shrink-0 ${theme.textMuted}`} />
                        </div>
                      )}
                    </a>
                  );
                }

                // Digital Menu Item Card (type: 'link', platform: 'menu', with price/category)
                if (
                  block.type === 'link' &&
                  block.platform === 'menu' &&
                  (block.metaLeft || block.metaRight)
                ) {
                  const thumbBroken = brokenThumbs[block.id];
                  const hasOrderUrl = Boolean(block.url && block.url.trim() && block.url.trim() !== 'https://');
                  const menuContent = (
                    <div className="flex items-start gap-3">
                      {block.thumbnailUrl && !thumbBroken && (
                        <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-black/10 bg-black/5">
                          <img
                            src={block.thumbnailUrl}
                            alt={block.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenThumbs((prev) => ({
                                ...prev,
                                [block.id]: true,
                              }))
                            }
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1 text-start">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            {block.metaRight && (
                              <p className={`text-[11px] font-medium ${theme.textMuted}`}>
                                {block.metaRight}
                                {block.highlight && (
                                  <>
                                    <span className="mx-1" aria-hidden="true">·</span>
                                    <span className={`font-semibold ${theme.accentText}`}>
                                      {t.menuBuilder.popularLabel}
                                    </span>
                                  </>
                                )}
                              </p>
                            )}
                            <h3 className="text-sm font-bold leading-snug">
                              {block.title || t.blocks.untitled}
                            </h3>
                          </div>
                          {block.metaLeft && (
                            <span
                              dir="ltr"
                              className={`text-xs font-bold font-mono-num whitespace-nowrap shrink-0 ${theme.accentText}`}
                            >
                              {block.metaLeft}
                            </span>
                          )}
                        </div>
                        {block.subtitle && (
                          <p className={`mt-1 text-xs leading-relaxed ${theme.textSecondary}`}>
                            {block.subtitle}
                          </p>
                        )}
                      </div>
                      {hasOrderUrl && (
                        <ArrowIcon
                          className={`w-4 h-4 shrink-0 mt-1 opacity-70 ${theme.textMuted}`}
                        />
                      )}
                    </div>
                  );

                  if (hasOrderUrl) {
                    return (
                      <a
                        key={block.id}
                        href={normalizeUrl(block.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => handleLinkInteraction(e, block)}
                        className={`block p-3.5 border transition-opacity hover:opacity-90 ${cardRadiusClass} ${theme.cardBg} ${theme.cardBorder}`}
                      >
                        {menuContent}
                      </a>
                    );
                  }

                  return (
                    <div
                      key={block.id}
                      className={`p-3.5 border ${cardRadiusClass} ${theme.cardBg} ${theme.cardBorder}`}
                    >
                      {menuContent}
                    </div>
                  );
                }

                // Standard Link Button
                return (
                  <a
                    key={block.id}
                    href={normalizeUrl(block.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => handleLinkInteraction(e, block)}
                    className={`group flex items-center justify-between gap-3 px-4 py-3.5 transition-all duration-150 ${radiusClass} ${getButtonSurface(
                      block.highlight
                    )}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="shrink-0 opacity-90">
                        <PlatformIcon platform={block.platform} className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 text-start">
                        <div className="text-sm font-semibold leading-snug truncate">
                          {block.title || t.blocks.untitled}
                        </div>
                        {block.subtitle && (
                          <div className="text-xs opacity-75 truncate mt-0.5">
                            {block.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                    <ArrowIcon
                      className={`w-4 h-4 shrink-0 opacity-70 transition-transform duration-150 group-hover:-translate-y-0.5 ${
                        isRtl ? 'group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'
                      }`}
                    />
                  </a>
                );
              })
            )}
          </div>

          {/* Quiet Footer Branding (hidden on Agency white-label plan) */}
          {!hideFooter && (
            <div className={`mt-8 pt-4 border-t ${theme.divider} text-center`}>
              <p className={`text-[11px] ${theme.textMuted}`}>
                {t.publicPage.poweredBy}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
