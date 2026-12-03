import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { Translations } from '../i18n/translations';

interface PWAInstallButtonProps {
  t: Translations;
  dir: 'ltr' | 'rtl';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  t,
  dir,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowGuide(true);
    }
  };

  return (
    <>
      <motion.button
        whileTap={{ scale: 0.98 }}
        type="button"
        onClick={handleClick}
        className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#F6EFE6] bg-[#2D1F17] hover:bg-[#3C291F] border border-[#4D372B] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
      >
        {isInstallable ? (
          <Download className="w-3.5 h-3.5 text-[#D4A373] shrink-0" />
        ) : (
          <Smartphone className="w-3.5 h-3.5 text-[#D4A373] shrink-0" />
        )}
        <span className="truncate">
          {isInstallable ? t.pwa.installApp : t.pwa.installOnIOS}
        </span>
      </motion.button>

      <AnimatePresence>
        {showGuide && (
          <div
            dir={dir}
            className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowGuide(false)}
              className="fixed inset-0 bg-[#140D09]/70 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-sm rounded-2xl bg-[#FFFDF9] border border-[#E5D8CA] p-6 shadow-2xl text-[#231914]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src="/assets/aistudio/clink_ecba390c.PNG"
                    alt="Central Link (cLink)"
                    className="w-11 h-11 rounded-xl object-cover border border-[#D8C5B3] shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-editorial text-lg font-bold text-[#231914] truncate">
                      {t.pwa.iosGuideTitle}
                    </h3>
                    <p className="text-[11px] text-[#7E6757] font-mono-num">
                      Central Link · cLink
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label={t.pwa.close}
                  className="p-1.5 rounded-lg text-[#7E6757] hover:text-[#231914] hover:bg-[#EFE6DC] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 space-y-2.5 text-xs text-[#523E32] leading-relaxed">
                <p className="flex items-start gap-2">
                  <Share className="w-3.5 h-3.5 text-[#7C4D32] mt-0.5 shrink-0" />
                  <span>{t.pwa.iosStep1}</span>
                </p>
                <p>{t.pwa.iosStep2}</p>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full py-2.5 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] hover:bg-[#382217] rounded-lg transition-colors cursor-pointer"
              >
                {t.pwa.close}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export const OfflineIndicator: React.FC<{ t: Translations }> = ({ t }) => {
  const isOnline = useOnlineStatus();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          key="offline-banner"
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-5 start-5 z-50 inline-flex items-center gap-2 rounded-xl bg-[#4A2E20] text-[#FFFDF9] border border-[#7C4D32] px-3.5 py-2 text-xs font-semibold shadow-lg"
        >
          <WifiOff className="w-3.5 h-3.5 text-[#E5C198] shrink-0" />
          <span>{t.pwa.offlineMode}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
