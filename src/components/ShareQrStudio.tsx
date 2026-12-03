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

interface ShareQrStudioProps {
  profile: BioProfile;
  isSignedIn: boolean;
  isPublishing: boolean;
  onPublishOrSave: () => void;
  onOpenStandalone: () => void;
  onImportProfile: (imported: BioProfile) => void;
}

const QR_PALETTES = [
  { id: 'obsidian', label: 'ڕەشی کلاسیک', dark: '#0F172A', light: '#FFFFFF' },
  { id: 'emerald', label: 'زەمەردی کار', dark: '#0F766E', light: '#FFFFFF' },
  { id: 'navy', label: 'شینی هەواڵ', dark: '#0C192C', light: '#FFFFFF' },
  { id: 'stone', label: 'قاوەیی گەرم', dark: '#292524', light: '#FAF8F4' },
];

export const ShareQrStudio: React.FC<ShareQrStudioProps> = ({
  profile,
  isSignedIn,
  isPublishing,
  onPublishOrSave,
  onOpenStandalone,
  onImportProfile,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const [paletteId, setPaletteId] = useState('obsidian');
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

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, card.width - 40, card.height - 40);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qrCanvas, 100, 90, 400, 400);

    ctx.fillStyle = selectedPalette.dark;
    ctx.textAlign = 'center';
    ctx.font = '700 30px "Vazirmatn", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(profile.displayName || 'کوردلینک', 300, 560);

    ctx.fillStyle = '#475569';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`@${profile.handle || 'kurdlink'}`, 300, 610);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '400 18px "Vazirmatn", sans-serif';
    ctx.fillText('کامیرای مۆبایلەکەت بگرە سەر کۆدەکە', 300, 665);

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
          setImportError('فایلەکە دروست نییە یان فۆرماتی کوردلینک نییە.');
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
        setImportError('نەتوانرا فایلەکە بخوێندرێتەوە.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          بڵاوکردنەوە، کۆدی QR و کارتی دیجیتاڵی
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
          پەڕەکەت بە شێوەی گشتی بڵاوبکەرەوە تا هەموو کەسێک بتوانێت لە ڕێگەی لینکی کورت و کۆدی QRەوە بیکاتەوە.
        </p>
      </div>

      {/* Cloud Publication Status Prompt if Not Yet Published */}
      {!profile.isCloud && (
        <div className="p-5 bg-white border border-teal-700/30 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              ئەم پەڕەیە هێشتا بە شێوەی گشتی تۆمار نەکراوە
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              {isSignedIn
                ? `کلیک لە بڵاوکردنەوە بکە تا ناونیشانی @${profile.handle} بە ناوی تۆوە تۆمار بکرێت و ببێتە لینکی کورت و هەمیشەیی.`
                : 'بە هەژماری گووگڵ بچۆ ژوورەوە بۆ ئەوەی ناونیشانی تایبەت بە خۆت تۆمار بکەیت و لینکە کورتەکەت بۆ هەمووان چالاک بکەیت.'}
            </p>
          </div>

          <button
            type="button"
            disabled={isPublishing}
            onClick={onPublishOrSave}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <CloudUpload className="w-4 h-4" />
            <span>
              {isPublishing
                ? 'لە بڵاوکردنەوەدایە...'
                : isSignedIn
                  ? 'تۆمارکردن و بڵاوکردنەوەی لینک'
                  : 'چوونەژوورەوە و بڵاوکردنەوە'}
            </span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Right Column (RTL): Link Sharing + vCard + Backup */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Direct Share Link Card */}
          <section className="p-6 bg-white border border-slate-200 rounded-xl">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">
                {profile.isCloud ? 'لینکی هەمیشەیی و کورت' : 'لینکی پێشبینینی کاتی'}
              </h2>
              <span className="text-xs font-medium text-slate-500">
                {profile.isCloud ? 'بڵاوکراوەی گشتی' : 'ڕەشنووسی ناوخۆیی'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              {profile.isCloud
                ? 'هەر کاتێک گۆڕانکاری لە پەڕەکەتدا بکەیت، هەمان ئەم لینکە ڕاستەوخۆ نوێ دەبێتەوە بۆ هەموو بینەرانت.'
                : 'پاش بڵاوکردنەوە لە داتابەیس، ئەم لینکە کورت دەبێتەوە بۆ ?u=' + profile.handle}
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                readOnly
                dir="ltr"
                value={shareUrl}
                onFocus={(e) => e.target.select()}
                className="flex-1 px-3.5 py-2.5 text-xs font-mono-num text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>کۆپی کرا</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>کۆپیکردنی لینک</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenStandalone}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-teal-800 bg-teal-50 rounded-lg hover:bg-teal-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>کردنەوەی پەڕەکە بە شێوەی سەربەخۆ</span>
              </button>

              <span className="text-xs text-slate-500">
                ناونیشان:{' '}
                <span dir="ltr" className="font-latin font-medium text-slate-700">
                  @{profile.handle}
                </span>
              </span>
            </div>
          </section>

          {/* vCard + JSON Tools */}
          <section className="p-6 bg-white border border-slate-200 rounded-xl space-y-5 flex-1">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                کارتی ژمارەی مۆبایل (vCard) و پاشەکەوت
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                فایلی vCard بدە بە کڕیار و هاوکارانت بۆ ئەوەی ناو، ژمارە، ئیمەیڵ و لینکت بە یەک کلیک بچێتە ناو مۆبایلەکەیان.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => downloadVCard(profile)}
                className="flex items-center justify-between gap-3 p-4 text-right bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    داگرتنی فایلی vCard (.vcf)
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    گونجاو بۆ iPhone و Android
                  </div>
                </div>
                <Contact className="w-5 h-5 text-teal-700 shrink-0" />
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="flex items-center justify-between gap-3 p-4 text-right bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    پاشەکەوتی نوسخەی یەدەگ (JSON)
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    بۆ هەڵگرتن یان گواستنەوەی پەڕەکەت
                  </div>
                </div>
                <FileJson className="w-5 h-5 text-slate-600 shrink-0" />
              </button>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-600">
                فایلی پاشەکەوتکراوی پێشووت هەیە؟
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>گەڕاندنەوەی فایل (Import)</span>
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
              <p className="text-xs font-medium text-red-600">{importError}</p>
            )}
            {importSuccess && (
              <p className="text-xs font-medium text-teal-700">
                پەڕەکە بە سەرکەوتوویی گەڕێندرایەوە و چالاک کرا.
              </p>
            )}
          </section>
        </div>

        {/* Left Column (RTL): Scannable QR Studio */}
        <section className="lg:col-span-5 p-6 bg-white border border-slate-200 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <h2 className="text-base font-bold text-slate-900">
                کۆدی QRی تایبەت بۆ چاپ و شاشە
              </h2>
              <QrCode className="w-5 h-5 text-teal-700" />
            </div>
            <p className="text-xs text-slate-500 mb-5">
              ڕەنگەکە هەڵبژێرە و وێنەی کوالێتی بەرز دابگرە بۆ چاپکردن لەسەر کارتی بزنس یان پیشاندان لە پەخشی ڕاستەوخۆدا.
            </p>

            {/* QR Canvas Preview */}
            <div className="flex flex-col items-center justify-center p-6 rounded-xl bg-slate-50 border border-slate-200">
              <div
                className="p-3 rounded-xl border border-slate-200 shadow-xs"
                style={{ backgroundColor: selectedPalette.light }}
              >
                <canvas
                  ref={canvasRef}
                  className="block w-[220px] h-[220px]"
                  aria-label="کۆدی QRی پەڕەکەت"
                />
              </div>
              <p className="mt-3 text-sm font-bold text-slate-900">
                {profile.displayName}
              </p>
              <p dir="ltr" className="text-xs font-latin text-slate-500">
                @{profile.handle}
              </p>
            </div>

            {/* Color Palette Selector */}
            <div className="mt-4">
              <span className="block text-xs font-semibold text-slate-700 mb-2">
                ڕەنگی کۆدی QR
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
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                        style={{ backgroundColor: pal.dark }}
                      />
                      <span className="truncate">{pal.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadQrPng}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>داگرتنی کارتی QR بە کوالێتی بەرز (PNG)</span>
          </button>
        </section>
      </div>
    </div>
  );
};
