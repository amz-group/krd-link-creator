import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import { Eye, EyeOff, Lock, Mail, User as UserIcon, X } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { syncUserAccount } from '../services/bioService';
import { Translations } from '../i18n/translations';

interface AuthModalProps {
  open: boolean;
  t: Translations;
  onClose: () => void;
  onAuthenticated: (user: FirebaseUser, message: string) => void;
}

type AuthMode = 'signin' | 'signup' | 'reset';

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  t,
  onClose,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const mapAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') return t.auth.providerDisabledHint;
    if (code === 'auth/unauthorized-domain') {
      return t.auth.unauthorizedDomainHint(window.location.hostname);
    }
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found'
    ) {
      return t.auth.invalidCredential;
    }
    if (code === 'auth/email-already-in-use') return t.auth.emailInUse;
    if (code === 'auth/weak-password') return t.auth.passwordTooShort;
    return code ? `${t.auth.genericError} (${code})` : t.auth.genericError;
  };

  const handleGoogle = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await syncUserAccount(result.user).catch(() => {});
      onAuthenticated(result.user, t.toasts.welcome(result.user.displayName || ''));
      onClose();
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setBusy(false);
        return;
      }
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirErr) {
          setErrorMsg(mapAuthError(redirErr));
        }
      } else {
        setErrorMsg(mapAuthError(err));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    if (mode === 'reset') {
      setBusy(true);
      try {
        await sendPasswordResetEmail(auth, trimmedEmail);
        setInfoMsg(t.auth.resetSent);
      } catch (err) {
        setErrorMsg(mapAuthError(err));
      } finally {
        setBusy(false);
      }
      return;
    }

    if (password.length < 6) {
      setErrorMsg(t.auth.passwordTooShort);
      return;
    }

    if (mode === 'signup' && password !== confirmPassword) {
      setErrorMsg(t.auth.passwordMismatch);
      return;
    }

    setBusy(true);
    try {
      if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        if (fullName.trim()) {
          await updateProfile(cred.user, { displayName: fullName.trim() });
        }
        await sendEmailVerification(cred.user).catch(() => {});
        onAuthenticated(cred.user, t.auth.verifySentNotice);
        onClose();
      } else {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        if (cred.user.emailVerified) {
          await syncUserAccount(cred.user).catch(() => {});
        }
        onAuthenticated(cred.user, t.toasts.welcome(cred.user.displayName || ''));
        onClose();
      }
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const inputCls =
    'w-full ps-9 pe-3.5 py-2.5 text-sm bg-white border border-[#DCCEC0] rounded-lg text-[#231914] placeholder:text-[#A48E7B] focus:outline-none focus:border-[#5C3A28] focus:ring-2 focus:ring-[#5C3A28]/14';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18100C]/60 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md bg-[#FFFDF9] border border-[#E5D8CA] rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 pt-5 pb-4 border-b border-[#EFE5D8] flex items-start justify-between gap-4">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-[#231914]">
                  {mode === 'signin'
                    ? t.auth.signInTitle
                    : mode === 'signup'
                      ? t.auth.signUpTitle
                      : t.auth.resetTitle}
                </h2>
                <p className="text-xs text-[#6E5849] mt-1 leading-relaxed">
                  {mode === 'signin'
                    ? t.auth.signInSubtitle
                    : mode === 'signup'
                      ? t.auth.signUpSubtitle
                      : t.auth.resetSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.auth.close}
                className="p-1.5 text-[#8C7362] hover:text-[#231914] rounded-lg hover:bg-[#F4EBE0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="px-6 pt-4">
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#EFE5D8] rounded-lg">
                {(
                  [
                    { id: 'signin', label: t.auth.tabSignIn },
                    { id: 'signup', label: t.auth.tabSignUp },
                    { id: 'reset', label: t.auth.tabReset },
                  ] as Array<{ id: AuthMode; label: string }>
                ).map((item) => {
                  const active = mode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => switchMode(item.id)}
                      className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                        active
                          ? 'bg-[#FFFDF9] text-[#231914] shadow-xs font-semibold'
                          : 'text-[#6E5849] hover:text-[#231914]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
              {mode !== 'reset' && (
                <>
                  <motion.button
                    whileTap={{ scale: 0.99 }}
                    type="button"
                    disabled={busy}
                    onClick={() => void handleGoogle()}
                    className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-[#231914] bg-white border border-[#DCCEC0] rounded-lg hover:bg-[#FAF4EC] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span>{t.auth.continueWithGoogle}</span>
                  </motion.button>

                  <div className="relative flex items-center justify-center">
                    <span className="w-full border-t border-[#EFE5D8]" />
                    <span className="bg-[#FFFDF9] px-3 text-[11px] text-[#8C7362] whitespace-nowrap absolute">
                      {t.auth.orWithEmail}
                    </span>
                  </div>
                </>
              )}

              <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-3.5">
                {mode === 'signup' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#4A382E] mb-1">
                      {t.auth.fullName}
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-[#8C7362] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={t.auth.fullNamePlaceholder}
                        className={inputCls}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#4A382E] mb-1">
                    {t.auth.email}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#8C7362] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.auth.emailPlaceholder}
                      className={`${inputCls} font-latin`}
                    />
                  </div>
                </div>

                {mode !== 'reset' && (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-[#4A382E]">
                        {t.auth.password}
                      </label>
                      {mode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => switchMode('reset')}
                          className="text-[11px] font-medium text-[#7C4D32] hover:underline cursor-pointer"
                        >
                          {t.auth.forgotPassword}
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#8C7362] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        minLength={6}
                        dir="ltr"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={t.auth.passwordPlaceholder}
                        className={`${inputCls} pe-10 font-latin`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        className="absolute end-3 top-1/2 -translate-y-1/2 text-[#8C7362] hover:text-[#231914] cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        {showPass ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {mode === 'signup' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#4A382E] mb-1">
                      {t.auth.confirmPassword}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#8C7362] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        minLength={6}
                        dir="ltr"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder={t.auth.passwordPlaceholder}
                        className={`${inputCls} font-latin`}
                      />
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#991B1B] leading-relaxed">
                    {errorMsg}
                  </div>
                )}

                {infoMsg && (
                  <div className="p-3 rounded-lg bg-[#F5ECE2] border border-[#D4B494] text-xs text-[#4A2E20] leading-relaxed">
                    {infoMsg}
                  </div>
                )}

                <motion.button
                  whileTap={{ scale: 0.99 }}
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 px-4 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] rounded-lg hover:bg-[#382217] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {busy
                    ? t.auth.processing
                    : mode === 'signin'
                      ? t.auth.submitSignIn
                      : mode === 'signup'
                        ? t.auth.submitSignUp
                        : t.auth.submitReset}
                </motion.button>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
