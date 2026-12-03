import React, { useEffect, useRef, useState } from 'react';
import { Check, Lock, Upload } from 'lucide-react';
import { BioProfile, ProfileCategory } from '../types/bio';
import { CATEGORY_LABELS, PRESET_AVATARS, PRESET_COVERS } from '../data/templates';
import { sanitizeHandle } from '../utils/share';
import {
  checkHandleAvailability,
  compressImageFile,
  HANDLE_REGEX,
} from '../services/bioService';

interface ProfileEditorProps {
  profile: BioProfile;
  currentUserId?: string;
  onChange: (updated: BioProfile) => void;
}

export const ProfileEditor: React.FC<ProfileEditorProps> = ({
  profile,
  currentUserId,
  onChange,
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

  // Live handle availability checker for unclaimed (non-cloud) drafts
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
          } else if (res.available || (currentUserId && res.ownerId === currentUserId)) {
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
  }, [profile.handle, profile.isCloud, currentUserId]);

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
      // Fallback ignored if invalid image
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-8">
      {/* Identity Section */}
      <section>
        <h2 className="text-base font-bold text-slate-900 mb-1">
          زانیاری سەرەکی و ناساندن
        </h2>
        <p className="text-xs text-slate-500 mb-5">
          ناو، پیشە و وێنەی خۆت یان بڕاندەکەت بە شێوەیەکی ڕوون و پڕۆفیشناڵ دابنێ.
        </p>

        {/* Avatar Picker */}
        <div className="mb-6">
          <label className="block text-xs font-semibold text-slate-700 mb-2.5">
            وێنەی پرۆفایل یان لۆگۆ
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm font-bold text-slate-400">
                  وێنە
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>بارکردنی وێنە</span>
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
                          ? 'border-teal-700 ring-2 ring-teal-700/25'
                          : 'border-slate-200 hover:border-slate-400'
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

        {/* Name & Handle Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="display-name"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              ناوی تەواو یان ناوی کار
            </label>
            <input
              id="display-name"
              type="text"
              maxLength={80}
              value={profile.displayName}
              onChange={(e) => updateField('displayName', e.target.value)}
              placeholder="بۆ نموونە: کاروان سەباح"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="handle"
                className="text-xs font-semibold text-slate-700"
              >
                ناونیشانی لینک (@handle)
              </label>
              {profile.isCloud ? (
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                  <Lock className="w-3 h-3" />
                  <span>تۆمارکراوە</span>
                </span>
              ) : handleStatus === 'checking' ? (
                <span className="text-[11px] text-slate-400">پشکنین...</span>
              ) : handleStatus === 'available' ? (
                <span className="text-[11px] font-semibold text-teal-700">
                  بەردەستە
                </span>
              ) : handleStatus === 'taken' ? (
                <span className="text-[11px] font-semibold text-red-600">
                  پێشتر گیراوە
                </span>
              ) : handleStatus === 'invalid' ? (
                <span className="text-[11px] text-amber-700">
                  لانی کەم ٣ پیت (a-z, 0-9, -)
                </span>
              ) : null}
            </div>
            <div
              dir="ltr"
              className={`flex items-center border rounded-lg overflow-hidden ${
                profile.isCloud
                  ? 'bg-slate-50 border-slate-200 text-slate-500'
                  : 'bg-white border-slate-300 focus-within:border-teal-700 focus-within:ring-2 focus-within:ring-teal-700/15'
              }`}
            >
              <span className="px-3 py-2.5 text-xs font-mono-num text-slate-500 bg-slate-50 border-r border-slate-200 select-none">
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
                placeholder="karwan-media"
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
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              پیشە یان ناونیشانی کار
            </label>
            <input
              id="role-title"
              type="text"
              maxLength={120}
              value={profile.roleTitle}
              onChange={(e) => updateField('roleTitle', e.target.value)}
              placeholder="بۆ نموونە: پێشکەشکاری تەلەفزیۆنی / خاوەن کار"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
            />
          </div>

          <div>
            <label
              htmlFor="location"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              شار یان شوێن
            </label>
            <input
              id="location"
              type="text"
              maxLength={80}
              value={profile.location}
              onChange={(e) => updateField('location', e.target.value)}
              placeholder="هەولێر، سلێمانی، دهۆک..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
            />
          </div>
        </div>

        {/* Category Segmented Picker */}
        <div className="mt-4">
          <span className="block text-xs font-semibold text-slate-700 mb-1.5">
            بواری کارکردن
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(Object.keys(CATEGORY_LABELS) as ProfileCategory[]).map((cat) => {
              const active = profile.category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => updateField('category', cat)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border text-center transition-colors cursor-pointer whitespace-nowrap truncate ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bio Textarea */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="bio-text"
              className="text-xs font-semibold text-slate-700"
            >
              کورتەیەک دەربارەت (Bio)
            </label>
            <span className="text-[11px] font-mono-num text-slate-400">
              {profile.bio.length}/260
            </span>
          </div>
          <textarea
            id="bio-text"
            rows={3}
            maxLength={260}
            value={profile.bio}
            onChange={(e) => updateField('bio', e.target.value)}
            placeholder="بە کورتی باسی کارەکانت، بەرنامەکانت یان خزمەتگوزارییەکانت بکە..."
            className="w-full px-3.5 py-2.5 text-sm leading-relaxed bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 resize-none"
          />
        </div>

        {/* Toggles Row */}
        <div className="mt-4 flex flex-wrap items-center gap-5 pt-2">
          <label className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <button
              type="button"
              role="switch"
              aria-checked={profile.isPublished !== false}
              onClick={() =>
                updateField('isPublished', profile.isPublished === false)
              }
              className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                profile.isPublished !== false ? 'bg-teal-700' : 'bg-slate-300'
              }`}
            >
              <span
                className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform absolute top-[3px] ${
                  profile.isPublished !== false ? 'left-[3px]' : 'right-[3px]'
                }`}
              />
            </button>
            <span>
              {profile.isPublished !== false
                ? 'پەڕەی گشتی (بۆ هەمووان کراوەیە)'
                : 'ڕەشنووس (تەنها خۆت دەیبینیت)'}
            </span>
          </label>

          <label className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <button
              type="button"
              role="switch"
              aria-checked={profile.showVCard}
              onClick={() => updateField('showVCard', !profile.showVCard)}
              className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                profile.showVCard ? 'bg-teal-700' : 'bg-slate-300'
              }`}
            >
              <span
                className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform absolute top-[3px] ${
                  profile.showVCard ? 'left-[3px]' : 'right-[3px]'
                }`}
              />
            </button>
            <span>دوگمەی پاشەکەوتی ژمارە (vCard)</span>
          </label>
        </div>
      </section>

      <hr className="border-slate-200" />

      {/* Cover Image Section */}
      <section>
        <div className="flex items-center justify-between gap-4 mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              وێنەی کەڤەر (بانەری سەرەوە)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              دیمەنێکی ستۆدیۆ، کافێ یان کارەکەت لە سەرەوەی پەڕەکە پیشان بدە.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={profile.showCover}
            onClick={() => updateField('showCover', !profile.showCover)}
            className={`w-9 h-5 rounded-full transition-colors relative shrink-0 cursor-pointer ${
              profile.showCover ? 'bg-teal-700' : 'bg-slate-300'
            }`}
          >
            <span
              className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform absolute top-[3px] ${
                profile.showCover ? 'left-[3px]' : 'right-[3px]'
              }`}
            />
          </button>
        </div>

        {profile.showCover && (
          <div className="flex flex-wrap items-center gap-2.5 mt-3">
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>بارکردنی کەڤەر</span>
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
                      ? 'border-teal-700 ring-2 ring-teal-700/25'
                      : 'border-slate-200 hover:border-slate-400'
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

      <hr className="border-slate-200" />

      {/* Quick Contact Bar Section */}
      <section>
        <h3 className="text-sm font-bold text-slate-900 mb-1">
          دوگمەکانی پەیوەندی خێرا
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          بۆ ئەوەی کڕیار یان بینەر بە یەک کلیک پەیوەندیت پێوە بکات (هەر خانەیەک بەتاڵ بێت پیشان نادرێت).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="qc-phone"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              ژمارەی تەلەفۆن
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
              className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 text-left"
            />
          </div>

          <div>
            <label
              htmlFor="qc-whatsapp"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              ژمارەی واتسئاپ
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
              className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 text-left"
            />
          </div>

          <div>
            <label
              htmlFor="qc-email"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              ئیمەیڵی کار و میدیا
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
              placeholder="press@domain.com"
              className="w-full px-3.5 py-2.5 text-sm font-latin bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 text-left"
            />
          </div>

          <div>
            <label
              htmlFor="qc-maps"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              لینکی نەخشەی گووگڵ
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
              className="w-full px-3.5 py-2.5 text-sm font-latin bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 text-left"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
