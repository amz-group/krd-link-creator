import React, { useEffect, useRef, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { Check, Lock, Upload } from 'lucide-react';
import { BioProfile, ProfileCategory } from '../types/bio';
import { PRESET_AVATARS, PRESET_COVERS } from '../data/templates';
import { sanitizeHandle } from '../utils/share';
import {
  checkHandleAvailability,
  compressImageFile,
  HANDLE_REGEX,
} from '../services/bioService';
import { Translations } from '../i18n/translations';
import { AccountSecurityPanel } from './AccountSecurityPanel';

interface ProfileEditorProps {
  profile: BioProfile;
  user: FirebaseUser | null;
  t: Translations;
  onChange: (updated: BioProfile) => void;
  onOpenAuthModal: () => void;
  onToast: (msg: string) => void;
  onUserRefreshed: () => void;
}

const CATEGORIES: ProfileCategory[] = ['creator', 'media', 'business', 'agency'];

export const ProfileEditor: React.FC<ProfileEditorProps> = ({
  profile,
  user,
  t,
  onChange,
  onOpenAuthModal,
  onToast,
  onUserRefreshed,
}) => {
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [handleStatus, setHandleStatus] = useState<
    'idle' | 'checking' | 'available' | 'taken' | 'invalid'
  >('idle');

  const updateField = <K extends keyof BioProfile>(
    key: K,
    value: BioProfile[K]
  ) => {
    onChange({
      ...profile,
      [key]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  useEffect(() => {
    if (profile.isCloud) {
      setHandleStatus('idle');
      return;
    }
    const clean = profile.handle.trim().toLowerCase();
    if (!HANDLE_REGEX.test(clean)) {
      setHandleStatus('invalid');
      return;
    }

    let cancelled = false;
    setHandleStatus('checking');
    const timer = window.setTimeout(() => {
      checkHandleAvailability(clean)
        .then((res) => {
          if (cancelled) return;
          if (!res.valid) {
            setHandleStatus('invalid');
          } else if (res.available || (user?.uid && res.ownerId === user.uid)) {
            setHandleStatus('available');
          } else {
            setHandleStatus('taken');
          }
        })
        .catch(() => {
          if (!cancelled) setHandleStatus('idle');
        });
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [profile.handle, profile.isCloud, user?.uid]);

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'avatarUrl' | 'coverUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed =
        field === 'avatarUrl'
          ? await compressImageFile(file, 320, 320, 0.8)
          : await compressImageFile(file, 880, 480, 0.76);
      updateField(field, compressed);
    } catch {
      // Ignore invalid image
    }
    e.target.value = '';
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-white border border-[#D8D1C3] rounded-lg text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#1B365D] focus:ring-2 focus:ring-[#1B365D]/12 transition-colors';

  return (
    <div className="space-y-9">
      {/* Section 0: Account, Sign-In Methods & Password Security */}
      <AccountSecurityPanel
        user={user}
        t={t}
        onOpenAuthModal={onOpenAuthModal}
        onToast={onToast}
        onUserRefreshed={onUserRefreshed}
      />

      <hr className="border-[#EAE4D8]" />

      {/* Section 1: Public Page Profile Identity */}
      <section>
        <div className="pb-4 mb-6 border-b border-[#EAE4D8]">
          <h2 className="font-editorial text-xl font-bold text-[#1C1917]">
            {t.profile.sectionTitle}
          </h2>
          <p className="text-xs text-[#57534E] mt-1">
            {t.profile.sectionSubtitle}
          </p>
        </div>

        {/* Avatar Row */}
        <div className="mb-6">
          <label className="block text-xs font-semibold text-[#44403C] mb-2.5">
            {t.profile.avatarLabel}
          </label>
          <div className="flex flex-wrap items-center gap-3.5">
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#DDD6C7] bg-[#F2EEE6] shrink-0">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm font-bold text-[#78716C]">
                  {(profile.displayName || 'K').slice(0, 1).toUpperCase()}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-white border border-[#D8D1C3] rounded-lg hover:bg-[#F7F4EE] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5 text-[#1B365D]" />
                <span>{t.profile.uploadImage}</span>
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => void handleFileUpload(e, 'avatarUrl')}
                className="hidden"
              />

              <div className="flex items-center gap-1.5">
                {PRESET_AVATARS.map((preset) => {
                  const selected = profile.avatarUrl === preset.url;
                  return (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => updateField('avatarUrl', preset.url)}
                      title={preset.label}
                      className={`relative w-9 h-9 rounded-lg overflow-hidden border transition-all cursor-pointer ${
                        selected
                          ? 'border-[#1B365D] ring-2 ring-[#1B365D]/20'
                          : 'border-[#DDD6C7] hover:border-[#A8A29E]'
                      }`}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Name & Handle */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="display-name"
              className="block text-xs font-semibold text-[#44403C] mb-1.5"
            >
              {t.profile.displayName}
            </label>
            <input
              id="display-name"
              type="text"
              maxLength={80}
              value={profile.displayName}
              onChange={(e) => updateField('displayName', e.target.value)}
              placeholder={t.profile.displayNamePlaceholder}
              className={inputClass}
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="handle"
                className="text-xs font-semibold text-[#44403C]"
              >
                {t.profile.handleLabel}
              </label>
              {profile.isCloud ? (
                <span className="inline-flex items-center gap-1 text-[11px] text-[#78716C]">
                  <Lock className="w-3 h-3" />
                  <span>{t.profile.handleRegistered}</span>
                </span>
              ) : handleStatus === 'checking' ? (
                <span className="text-[11px] text-[#78716C]">
                  {t.profile.handleChecking}
                </span>
              ) : handleStatus === 'available' ? (
                <span className="text-[11px] font-semibold text-[#14532D]">
                  {t.profile.handleAvailable}
                </span>
              ) : handleStatus === 'taken' ? (
                <span className="text-[11px] font-semibold text-[#991B1B]">
                  {t.profile.handleTaken}
                </span>
              ) : handleStatus === 'invalid' ? (
                <span className="text-[11px] text-[#92400E]">
                  {t.profile.handleInvalid}
                </span>
              ) : null}
            </div>
            <div
              dir="ltr"
              className={`flex items-center border rounded-lg overflow-hidden transition-colors ${
                profile.isCloud
                  ? 'bg-[#F5F2EB] border-[#E2DCD0] text-[#78716C]'
                  : 'bg-white border-[#D8D1C3] focus-within:border-[#1B365D] focus-within:ring-2 focus-within:ring-[#1B365D]/12'
              }`}
            >
              <span className="px-3 py-2.5 text-xs font-mono-num text-[#78716C] bg-[#F7F4EE] border-r border-[#E2DCD0] select-none">
                ?u=
              </span>
              <input
                id="handle"
                type="text"
                disabled={Boolean(profile.isCloud)}
                value={profile.handle}
                onChange={(e) =>
                  updateField('handle', sanitizeHandle(e.target.value))
                }
                placeholder="dr-sherko-academic"
                className="w-full px-3 py-2.5 text-sm font-latin focus:outline-none disabled:bg-transparent disabled:cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Role & Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <div>
            <label
              htmlFor="role-title"
              className="block text-xs font-semibold text-[#44403C] mb-1.5"
            >
              {t.profile.roleLabel}
            </label>
            <input
              id="role-title"
              type="text"
              maxLength={120}
              value={profile.roleTitle}
              onChange={(e) => updateField('roleTitle', e.target.value)}
              placeholder={t.profile.rolePlaceholder}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="location"
              className="block text-xs font-semibold text-[#44403C] mb-1.5"
            >
              {t.profile.locationLabel}
            </label>
            <input
              id="location"
              type="text"
              maxLength={80}
              value={profile.location}
              onChange={(e) => updateField('location', e.target.value)}
              placeholder={t.profile.locationPlaceholder}
              className={inputClass}
            />
          </div>
        </div>

        {/* Category Segmented Picker */}
        <div className="mt-5">
          <span className="block text-xs font-semibold text-[#44403C] mb-2">
            {t.profile.categoryLabel}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CATEGORIES.map((cat) => {
              const active = profile.category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => updateField('category', cat)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border text-center transition-colors cursor-pointer whitespace-nowrap truncate ${
                    active
                      ? 'bg-[#1B365D] text-[#FDFCFA] border-[#1B365D]'
                      : 'bg-white text-[#44403C] border-[#DDD6C7] hover:border-[#A8A29E]'
                  }`}
                >
                  {t.categories[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bio */}
        <div className="mt-5">
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="bio-text"
              className="text-xs font-semibold text-[#44403C]"
            >
              {t.profile.bioLabel}
            </label>
            <span className="text-[11px] font-mono-num text-[#78716C]">
              {profile.bio.length}/260
            </span>
          </div>
          <textarea
            id="bio-text"
            rows={3}
            maxLength={260}
            value={profile.bio}
            onChange={(e) => updateField('bio', e.target.value)}
            placeholder={t.profile.bioPlaceholder}
            className={`${inputClass} leading-relaxed resize-none`}
          />
        </div>

        {/* Visibility & vCard Switches */}
        <div className="mt-5 flex flex-wrap items-center gap-6 pt-2">
          <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#44403C] cursor-pointer select-none">
            <button
              type="button"
              role="switch"
              aria-checked={profile.isPublished !== false}
              onClick={() =>
                updateField('isPublished', profile.isPublished === false)
              }
              className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                profile.isPublished !== false ? 'bg-[#1B365D]' : 'bg-[#D6CEBE]'
              }`}
            >
              <span
                className={`block w-3.5 h-3.5 rounded-full bg-white transition-all absolute top-[3px] ${
                  profile.isPublished !== false ? 'end-[3px]' : 'start-[3px]'
                }`}
              />
            </button>
            <span>
              {profile.isPublished !== false
                ? t.profile.visibilityPublic
                : t.profile.visibilityDraft}
            </span>
          </label>

          <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#44403C] cursor-pointer select-none">
            <button
              type="button"
              role="switch"
              aria-checked={profile.showVCard}
              onClick={() => updateField('showVCard', !profile.showVCard)}
              className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                profile.showVCard ? 'bg-[#1B365D]' : 'bg-[#D6CEBE]'
              }`}
            >
              <span
                className={`block w-3.5 h-3.5 rounded-full bg-white transition-all absolute top-[3px] ${
                  profile.showVCard ? 'end-[3px]' : 'start-[3px]'
                }`}
              />
            </button>
            <span>{t.profile.showVCard}</span>
          </label>
        </div>
      </section>

      <hr className="border-[#EAE4D8]" />

      {/* Section 2: Cover Banner */}
      <section>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-editorial text-lg font-bold text-[#1C1917]">
              {t.profile.coverTitle}
            </h3>
            <p className="text-xs text-[#57534E] mt-0.5">
              {t.profile.coverSubtitle}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={profile.showCover}
            onClick={() => updateField('showCover', !profile.showCover)}
            className={`w-9 h-5 rounded-full transition-colors relative shrink-0 cursor-pointer ${
              profile.showCover ? 'bg-[#1B365D]' : 'bg-[#D6CEBE]'
            }`}
          >
            <span
              className={`block w-3.5 h-3.5 rounded-full bg-white transition-all absolute top-[3px] ${
                profile.showCover ? 'end-[3px]' : 'start-[3px]'
              }`}
            />
          </button>
        </div>

        {profile.showCover && (
          <div className="flex flex-wrap items-center gap-2.5 mt-4">
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-white border border-[#D8D1C3] rounded-lg hover:bg-[#F7F4EE] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-[#1B365D]" />
              <span>{t.profile.uploadCover}</span>
            </button>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleFileUpload(e, 'coverUrl')}
              className="hidden"
            />

            {PRESET_COVERS.map((c) => {
              const selected = profile.coverUrl === c.url;
              return (
                <button
                  key={c.url}
                  type="button"
                  onClick={() => updateField('coverUrl', c.url)}
                  className={`relative h-10 w-16 rounded-lg overflow-hidden border transition-all cursor-pointer ${
                    selected
                      ? 'border-[#1B365D] ring-2 ring-[#1B365D]/20'
                      : 'border-[#DDD6C7] hover:border-[#A8A29E]'
                  }`}
                  title={c.label}
                >
                  <img
                    src={c.url}
                    alt={c.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {selected && (
                    <span className="absolute inset-0 bg-black/35 flex items-center justify-center text-white">
                      <Check className="w-4 h-4" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </section>

      <hr className="border-[#EAE4D8]" />

      {/* Section 3: Quick Contact */}
      <section>
        <h3 className="font-editorial text-lg font-bold text-[#1C1917] mb-1">
          {t.profile.quickContactTitle}
        </h3>
        <p className="text-xs text-[#57534E] mb-4">
          {t.profile.quickContactSubtitle}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="qc-phone"
              className="block text-xs font-semibold text-[#44403C] mb-1.5"
            >
              {t.profile.phone}
            </label>
            <input
              id="qc-phone"
              type="tel"
              dir="ltr"
              maxLength={32}
              value={profile.quickContact.phone || ''}
              onChange={(e) =>
                updateField('quickContact', {
                  ...profile.quickContact,
                  phone: e.target.value,
                })
              }
              placeholder="+964 750 123 4567"
              className={`${inputClass} font-mono-num text-left`}
            />
          </div>

          <div>
            <label
              htmlFor="qc-whatsapp"
              className="block text-xs font-semibold text-[#44403C] mb-1.5"
            >
              {t.profile.whatsapp}
            </label>
            <input
              id="qc-whatsapp"
              type="tel"
              dir="ltr"
              maxLength={32}
              value={profile.quickContact.whatsapp || ''}
              onChange={(e) =>
                updateField('quickContact', {
                  ...profile.quickContact,
                  whatsapp: e.target.value,
                })
              }
              placeholder="+964 750 123 4567"
              className={`${inputClass} font-mono-num text-left`}
            />
          </div>

          <div>
            <label
              htmlFor="qc-email"
              className="block text-xs font-semibold text-[#44403C] mb-1.5"
            >
              {t.profile.email}
            </label>
            <input
              id="qc-email"
              type="email"
              dir="ltr"
              maxLength={254}
              value={profile.quickContact.email || ''}
              onChange={(e) =>
                updateField('quickContact', {
                  ...profile.quickContact,
                  email: e.target.value,
                })
              }
              placeholder="name@institution.edu"
              className={`${inputClass} font-latin text-left`}
            />
          </div>

          <div>
            <label
              htmlFor="qc-maps"
              className="block text-xs font-semibold text-[#44403C] mb-1.5"
            >
              {t.profile.mapsUrl}
            </label>
            <input
              id="qc-maps"
              type="url"
              dir="ltr"
              maxLength={512}
              value={profile.quickContact.mapUrl || ''}
              onChange={(e) =>
                updateField('quickContact', {
                  ...profile.quickContact,
                  mapUrl: e.target.value,
                })
              }
              placeholder="https://maps.google.com/..."
              className={`${inputClass} font-latin text-left`}
            />
          </div>
        </div>
      </section>
    </div>
  );
};
