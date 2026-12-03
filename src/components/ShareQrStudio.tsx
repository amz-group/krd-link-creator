import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  CloudUpload,
  Contact,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  QrCode,
  Upload,
} from 'lucide-react';
import { BioProfile } from '../types/bio';
import { buildShareableUrl, downloadVCard } from '../utils/share';
import { AppLang, Translations } from '../i18n/translations';

interface ShareQrStudioProps {
  profile: BioProfile;
  isSignedIn: boolean;
  isPublishing: boolean;
  lang: AppLang;
  t: Translations;
  onPublishOrSave: () => void;
  onOpenStandalone: () => void;
  onImportProfile: (imported: BioProfile) => void;
}

const QR_PALETTES: Array<{
  id: string;
  labels: Record<AppLang, string>;
  dark: string;
  light: string;
}> = [
  {
    id: 'oxford',
    labels: { en: 'Oxford Navy', ku: 'شینی ئەکادیمی', ar: 'أزرق أكاديمي' },
    dark: '#1B365D',
    light: '#FDFCFA',
  },
  {
    id: 'charcoal',
    labels: { en: 'Classic Ink', ku: 'ڕەشی کلاسیک', ar: 'حبر كلاسيكي' },
    dark: '#1C1917',
    light: '#FFFFFF',
  },
  {
    id: 'emerald',
    labels: { en: 'Emerald', ku: 'زەمەردی کار', ar: 'زمردي' },
    dark: '#14532D',
    light: '#FFFFFF',
  },
  {
    id: 'stone',
    labels: { en: 'Warm Stone', ku: 'قاوەیی گەرم', ar: 'حجري دافئ' },
    dark: '#44403C',
    light: '#F7F4EE',
  },
];

export const ShareQrStudio: React.FC<ShareQrStudioProps> = ({
  profile,
  isSignedIn,
  isPublishing,
  lang,
  t,
  onPublishOrSave,
  onOpenStandalone,
  onImportProfile,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const [paletteId, setPaletteId] = useState('oxford');
  const [copied, setCopied] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);

  const shareUrl = useMemo(() => buildShareableUrl(profile), [profile]);
  const selectedPalette =
    QR_PALETTES.find((p) => p.id === paletteId) || QR_PALETTES[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    QRCode.toCanvas(
      canvas,
      shareUrl,
      {
        width: 240,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: selectedPalette.dark,
          light: selectedPalette.light,
        },
      },
      () => {
        // Rendered cleanly onto canvas
      }
    );
  }, [shareUrl, selectedPalette]);

  const handleCopyUrl = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQrPng = () => {
    const qrCanvas = canvasRef.current;
    if (!qrCanvas) return;

    const card = document.createElement('canvas');
    card.width = 600;
    card.height = 740;
    const ctx = card.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = selectedPalette.light;
    ctx.fillRect(0, 0, card.width, card.height);

    ctx.strokeStyle = '#D6CEBE';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, card.width - 40, card.height - 40);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qrCanvas, 100, 90, 400, 400);

    ctx.fillStyle = selectedPalette.dark;
    ctx.textAlign = 'center';
    ctx.font = '700 32px "Cormorant Garamond", "Amiri", serif';
    ctx.fillText(profile.displayName || t.brand, 300, 560);

    ctx.fillStyle = '#57534E';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`@${profile.handle || 'kurdlink'}`, 300, 610);

    ctx.fillStyle = '#78716C';
    ctx.font = '400 18px "Plus Jakarta Sans", "Vazirmatn", sans-serif';
    ctx.fillText(t.share.qrScanHint, 300, 665);

    const dataUrl = card.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${profile.handle || 'kurdlink'}-qr.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.handle || 'kurdlink'}-backup.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as BioProfile;
        if (!parsed || !parsed.displayName || !Array.isArray(parsed.blocks)) {
          setImportError(t.share.importErrorInvalid);
          return;
        }
        setImportError(null);
        onImportProfile({
          ...parsed,
          id: `draft-${Date.now()}`,
          isCloud: false,
          ownerId: undefined,
          verified: false,
          updatedAt: new Date().toISOString(),
        });
        setImportSuccess(true);
        window.setTimeout(() => setImportSuccess(false), 2500);
      } catch {
        setImportError(t.share.importErrorRead);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-[#E2DCD0]">
        <p className="text-xs font-medium text-[#78716C] mb-1.5">
          {t.share.kicker}
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917] tracking-tight">
          {t.share.title}
        </h1>
        <p className="text-sm text-[#57534E] mt-2 max-w-2xl leading-relaxed">
          {t.share.subtitle}
        </p>
      </div>

      {/* Publish Notice if Draft */}
      {!profile.isCloud && (
        <div className="p-5 bg-[#FDFCFA] border border-[#1B365D]/30 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-[#1C1917]">
              {t.share.draftNoticeTitle}
            </h2>
            <p className="text-xs text-[#57534E] mt-1">
              {isSignedIn
                ? t.share.draftNoticeSignedIn(profile.handle)
                : t.share.draftNoticeGuest}
            </p>
          </div>

          <button
            type="button"
            disabled={isPublishing}
            onClick={onPublishOrSave}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FDFCFA] bg-[#1B365D] rounded-lg hover:bg-[#142947] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <CloudUpload className="w-4 h-4" />
            <span>
              {isPublishing
                ? t.toolbar.saving
                : isSignedIn
                  ? t.share.publishBtn
                  : t.share.signInAndPublishBtn}
            </span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Primary Column */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <section className="p-6 bg-[#FDFCFA] border border-[#E2DCD0] rounded-xl">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-editorial text-xl font-bold text-[#1C1917]">
                {profile.isCloud
                  ? t.share.permanentLinkTitle
                  : t.share.previewLinkTitle}
              </h2>
              <span className="text-xs font-medium text-[#78716C]">
                {profile.isCloud ? t.studio.published : t.studio.localDraft}
              </span>
            </div>
            <p className="text-xs text-[#57534E] mt-1.5 mb-4">
              {profile.isCloud
                ? t.share.permanentLinkDesc
                : t.share.previewLinkDesc(profile.handle)}
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                readOnly
                dir="ltr"
                value={shareUrl}
                onFocus={(e) => e.target.select()}
                className="flex-1 px-3.5 py-2.5 text-xs font-mono-num text-[#44403C] bg-[#F7F4EE] border border-[#DDD6C7] rounded-lg focus:outline-none focus:border-[#1B365D]"
              />
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#FDFCFA] bg-[#1C1917] rounded-lg hover:bg-[#292524] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{t.studio.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>{t.share.copyLink}</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 pt-4 border-t border-[#EFEAE0] flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenStandalone}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1B365D] bg-[#EEF2F7] rounded-lg hover:bg-[#E2E8F0] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{t.share.openStandalone}</span>
              </button>

              <span className="text-xs text-[#78716C]">
                {t.share.handlePrefix}:{' '}
                <span dir="ltr" className="font-latin font-medium text-[#1C1917]">
                  @{profile.handle}
                </span>
              </span>
            </div>
          </section>

          <section className="p-6 bg-[#FDFCFA] border border-[#E2DCD0] rounded-xl space-y-5 flex-1">
            <div>
              <h2 className="font-editorial text-xl font-bold text-[#1C1917]">
                {t.share.vcardSectionTitle}
              </h2>
              <p className="text-xs text-[#57534E] mt-1">
                {t.share.vcardSectionDesc}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => downloadVCard(profile)}
                className="flex items-center justify-between gap-3 p-4 text-start bg-[#FAF8F4] hover:bg-[#F2EEE6] border border-[#E2DCD0] rounded-lg transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-sm font-semibold text-[#1C1917]">
                    {t.share.downloadVcard}
                  </div>
                  <div className="text-xs text-[#78716C] mt-0.5">
                    {t.share.vcardHint}
                  </div>
                </div>
                <Contact className="w-5 h-5 text-[#1B365D] shrink-0" />
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="flex items-center justify-between gap-3 p-4 text-start bg-[#FAF8F4] hover:bg-[#F2EEE6] border border-[#E2DCD0] rounded-lg transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-sm font-semibold text-[#1C1917]">
                    {t.share.exportJson}
                  </div>
                  <div className="text-xs text-[#78716C] mt-0.5">
                    {t.share.exportJsonHint}
                  </div>
                </div>
                <FileJson className="w-5 h-5 text-[#57534E] shrink-0" />
              </button>
            </div>

            <div className="pt-3 border-t border-[#EFEAE0] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#57534E]">
                {t.share.haveBackup}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1C1917] bg-white border border-[#D8D1C3] rounded-lg hover:bg-[#F7F4EE] cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t.share.importJson}</span>
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportJson}
                  className="hidden"
                />
              </div>
            </div>

            {importError && (
              <p className="text-xs font-medium text-[#991B1B]">{importError}</p>
            )}
            {importSuccess && (
              <p className="text-xs font-medium text-[#14532D]">
                {t.share.importSuccess}
              </p>
            )}
          </section>
        </div>

        {/* QR Plate Column */}
        <section className="lg:col-span-5 p-6 bg-[#FDFCFA] border border-[#E2DCD0] rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <h2 className="font-editorial text-xl font-bold text-[#1C1917]">
                {t.share.qrTitle}
              </h2>
              <QrCode className="w-5 h-5 text-[#1B365D]" />
            </div>
            <p className="text-xs text-[#57534E] mb-5">
              {t.share.qrSubtitle}
            </p>

            <div className="flex flex-col items-center justify-center p-6 rounded-xl bg-[#F7F4EE] border border-[#E2DCD0]">
              <div
                className="p-3 rounded-xl border border-[#DDD6C7]"
                style={{ backgroundColor: selectedPalette.light }}
              >
                <canvas
                  ref={canvasRef}
                  className="block w-[220px] h-[220px]"
                  aria-label="QR Code"
                />
              </div>
              <p className="mt-3.5 font-editorial text-lg font-bold text-[#1C1917]">
                {profile.displayName}
              </p>
              <p dir="ltr" className="text-xs font-latin text-[#78716C]">
                @{profile.handle}
              </p>
            </div>

            <div className="mt-4">
              <span className="block text-xs font-semibold text-[#44403C] mb-2">
                {t.share.qrColorLabel}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {QR_PALETTES.map((pal) => {
                  const active = pal.id === paletteId;
                  return (
                    <button
                      key={pal.id}
                      type="button"
                      onClick={() => setPaletteId(pal.id)}
                      className={`flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-[#1B365D] bg-[#1B365D] text-[#FDFCFA]'
                          : 'border-[#DDD6C7] bg-white text-[#44403C] hover:border-[#A8A29E]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                        style={{ backgroundColor: pal.dark }}
                      />
                      <span className="truncate">{pal.labels[lang]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadQrPng}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-[#FDFCFA] bg-[#1B365D] rounded-lg hover:bg-[#142947] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{t.share.downloadQrPng}</span>
          </button>
        </section>
      </div>
    </div>
  );
};
