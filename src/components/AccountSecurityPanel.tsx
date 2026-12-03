import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  EmailAuthProvider,
  linkWithCredential,
  reauthenticateWithCredential,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  updatePassword,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { auth } from '../firebase';
import { syncUserAccount } from '../services/bioService';
import { Translations } from '../i18n/translations';

interface AccountSecurityPanelProps {
  user: FirebaseUser | null;
  t: Translations;
  onOpenAuthModal: () => void;
  onToast: (msg: string) => void;
  onUserRefreshed: () => void;
}

export const AccountSecurityPanel: React.FC<AccountSecurityPanelProps> = ({
  user,
  t,
  onOpenAuthModal,
  onToast,
  onUserRefreshed,
}) => {
  const [accountName, setAccountName] = useState(user?.displayName || '');
  const [savingName, setSavingName] = useState(false);

  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);
  const [passSuccess, setPassSuccess] = useState<string | null>(null);
  const [verifyingBusy, setVerifyingBusy] = useState(false);

  useEffect(() => {
    setAccountName(user?.displayName || '');
  }, [user?.displayName]);

  const hasPasswordProvider = Boolean(
    user?.providerData.some((p) => p.providerId === 'password')
  );
  const hasGoogleProvider = Boolean(
    user?.providerData.some((p) => p.providerId === 'google.com')
  );

  const handleUpdateAccountName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !accountName.trim()) return;
    setSavingName(true);
    try {
      await updateProfile(user, { displayName: accountName.trim() });
      if (user.emailVerified) {
        await syncUserAccount(user).catch(() => {});
      }
      onUserRefreshed();
      onToast(t.account.accountNameUpdated);
    } catch {
      onToast(t.auth.genericError);
    } finally {
      setSavingName(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setVerifyingBusy(true);
    try {
      await sendEmailVerification(user);
      onToast(t.account.verificationResent);
    } catch {
      onToast(t.auth.genericError);
    } finally {
      setVerifyingBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    if (!user) return;
    setVerifyingBusy(true);
    try {
      await reload(user);
      onUserRefreshed();
      if (auth.currentUser?.emailVerified) {
        await syncUserAccount(auth.currentUser).catch(() => {});
        onToast(t.account.emailVerified);
      }
    } finally {
      setVerifyingBusy(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email) return;
    setPassError(null);
    setPassSuccess(null);

    if (newPass.length < 6) {
      setPassError(t.auth.passwordTooShort);
      return;
    }
    if (newPass !== confirmPass) {
      setPassError(t.auth.passwordMismatch);
      return;
    }

    setSavingPass(true);
    try {
      if (hasPasswordProvider) {
        const cred = EmailAuthProvider.credential(user.email, currentPass);
        await reauthenticateWithCredential(user, cred);
        await updatePassword(user, newPass);
        setPassSuccess(t.account.passwordUpdated);
        onToast(t.account.passwordUpdated);
      } else {
        const cred = EmailAuthProvider.credential(user.email, newPass);
        await linkWithCredential(user, cred);
        onUserRefreshed();
        setPassSuccess(t.account.passwordLinked);
        onToast(t.account.passwordLinked);
      }
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setPassError(t.account.reauthFailed);
      } else if (code === 'auth/requires-recent-login') {
        setPassError(t.account.requiresRecentLogin);
      } else if (code === 'auth/operation-not-allowed') {
        setPassError(t.auth.providerDisabledHint);
      } else if (code === 'auth/weak-password') {
        setPassError(t.auth.passwordTooShort);
      } else {
        setPassError(code ? `${t.auth.genericError} (${code})` : t.auth.genericError);
      }
    } finally {
      setSavingPass(false);
    }
  };

  const handleSendResetEmail = async () => {
    if (!user?.email) return;
    setPassError(null);
    setPassSuccess(null);
    try {
      await sendPasswordResetEmail(auth, user.email);
      setPassSuccess(t.auth.resetSent);
      onToast(t.auth.resetSent);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      setPassError(
        code === 'auth/operation-not-allowed'
          ? t.auth.providerDisabledHint
          : t.auth.genericError
      );
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCCEC0] rounded-lg text-[#231914] placeholder:text-[#A48E7B] focus:outline-none focus:border-[#5C3A28] focus:ring-2 focus:ring-[#5C3A28]/14';

  if (!user) {
    return (
      <section className="max-w-2xl space-y-6">
        <div className="pb-5 border-b border-[#E5D8CA]">
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#231914] tracking-tight">
            {t.account.sectionTitle}
          </h1>
          <p className="text-sm text-[#6E5849] mt-2 leading-relaxed">
            {t.account.sectionSubtitle}
          </p>
        </div>

        <div className="p-6 bg-[#FFFDF9] border border-[#E5D8CA] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#7C4D32]" />
              <h2 className="font-editorial text-xl font-bold text-[#231914]">
                {t.account.notSignedInTitle}
              </h2>
            </div>
            <p className="text-xs text-[#6E5849] leading-relaxed max-w-lg">
              {t.account.notSignedInDesc}
            </p>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={onOpenAuthModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] rounded-lg hover:bg-[#382217] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogIn className="w-4 h-4" />
            <span>{t.account.openSignIn}</span>
          </motion.button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-3xl space-y-7">
      <div className="pb-5 border-b border-[#E5D8CA]">
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#231914] tracking-tight">
          {t.account.sectionTitle}
        </h1>
        <p className="text-sm text-[#6E5849] mt-2 leading-relaxed">
          {t.account.sectionSubtitle}
        </p>
      </div>

      {/* Identity Summary + Verification Status */}
      <div className="p-5 sm:p-6 bg-[#FFFDF9] border border-[#E5D8CA] rounded-xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-full overflow-hidden bg-[#F4EBE0] border border-[#DCCEC0] shrink-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Account'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm font-bold text-[#6E5849]">
                  {(user.displayName || user.email || 'K').slice(0, 1).toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-base font-bold text-[#231914] truncate">
                {user.displayName || user.email}
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#8C7362] mt-0.5">
                <span dir="ltr" className="font-latin">
                  {user.email}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.account.connectedMethods}:{' '}
                  {[
                    hasGoogleProvider ? t.account.googleProvider : null,
                    hasPasswordProvider ? t.account.passwordProvider : null,
                  ]
                    .filter(Boolean)
                    .join(' / ')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-medium shrink-0">
            {user.emailVerified ? (
              <span className="inline-flex items-center gap-1.5 text-[#166534]">
                <CheckCircle2 className="w-4 h-4" />
                <span>{t.account.emailVerified}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[#9A5B13]">
                <MailCheck className="w-4 h-4" />
                <span>{t.account.emailUnverified}</span>
              </span>
            )}
          </div>
        </div>

        {/* Unverified Email Action Strip */}
        {!user.emailVerified && (
          <div className="pt-4 border-t border-[#EFE5D8] flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={verifyingBusy}
              onClick={() => void handleResendVerification()}
              className="px-3.5 py-2 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] rounded-lg hover:bg-[#382217] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {t.account.resendVerification}
            </button>
            <button
              type="button"
              disabled={verifyingBusy}
              onClick={() => void handleRefreshVerification()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#4A382E] bg-white border border-[#DCCEC0] rounded-lg hover:bg-[#F5ECE2] cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t.account.refreshStatus}</span>
            </button>
          </div>
        )}

        {/* Account Display Name Form */}
        <form
          onSubmit={(e) => void handleUpdateAccountName(e)}
          className="pt-4 border-t border-[#EFE5D8] flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
        >
          <div className="flex-1">
            <label
              htmlFor="account-display-name"
              className="block text-xs font-semibold text-[#4A382E] mb-1.5"
            >
              {t.account.accountNameLabel}
            </label>
            <input
              id="account-display-name"
              type="text"
              maxLength={100}
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            disabled={savingName}
            className="px-4 py-2.5 text-xs font-semibold text-[#231914] bg-[#FAF5EE] border border-[#DCCEC0] rounded-lg hover:bg-[#EFE5D8] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {savingName ? t.auth.processing : t.account.updateAccountName}
          </button>
        </form>
      </div>

      {/* Password Management Form */}
      <form
        onSubmit={(e) => void handlePasswordSubmit(e)}
        className="p-6 bg-[#FFFDF9] border border-[#E5D8CA] rounded-xl space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#7C4D32]" />
              <h2 className="font-editorial text-xl font-bold text-[#231914]">
                {hasPasswordProvider
                  ? t.account.passwordSectionTitle
                  : t.account.setPasswordTitle}
              </h2>
            </div>
            <p className="text-xs text-[#6E5849] mt-1 leading-relaxed">
              {hasPasswordProvider
                ? t.account.passwordSectionDesc
                : t.account.setPasswordDesc}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPass((v) => !v)}
            className="p-1.5 text-[#8C7362] hover:text-[#231914] rounded-md hover:bg-[#F4EBE0] cursor-pointer shrink-0"
            aria-label="Toggle password visibility"
          >
            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {hasPasswordProvider && (
            <div className="sm:col-span-2">
              <label
                htmlFor="current-password"
                className="block text-xs font-semibold text-[#4A382E] mb-1.5"
              >
                {t.account.currentPassword}
              </label>
              <input
                id="current-password"
                type={showPass ? 'text' : 'password'}
                required
                dir="ltr"
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                className={`${inputCls} font-latin`}
              />
            </div>
          )}

          <div>
            <label
              htmlFor="new-password"
              className="block text-xs font-semibold text-[#4A382E] mb-1.5"
            >
              {t.account.newPassword}
            </label>
            <input
              id="new-password"
              type={showPass ? 'text' : 'password'}
              required
              minLength={6}
              dir="ltr"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder={t.auth.passwordPlaceholder}
              className={`${inputCls} font-latin`}
            />
          </div>

          <div>
            <label
              htmlFor="confirm-new-password"
              className="block text-xs font-semibold text-[#4A382E] mb-1.5"
            >
              {t.account.confirmNewPassword}
            </label>
            <input
              id="confirm-new-password"
              type={showPass ? 'text' : 'password'}
              required
              minLength={6}
              dir="ltr"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              placeholder={t.auth.passwordPlaceholder}
              className={`${inputCls} font-latin`}
            />
          </div>
        </div>

        {passError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#991B1B]">
            {passError}
          </div>
        )}

        {passSuccess && (
          <div className="p-3 rounded-lg bg-[#F5ECE2] border border-[#D4B494] text-xs text-[#4A2E20] font-medium">
            {passSuccess}
          </div>
        )}

        <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={savingPass}
            className="px-4 py-2.5 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] rounded-lg hover:bg-[#382217] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            {savingPass
              ? t.auth.processing
              : hasPasswordProvider
                ? t.account.changePasswordBtn
                : t.account.setPasswordBtn}
          </motion.button>

          <button
            type="button"
            onClick={() => void handleSendResetEmail()}
            className="text-xs font-medium text-[#6E5849] hover:text-[#4A2E20] underline underline-offset-4 cursor-pointer"
          >
            {t.account.sendResetEmailBtn}
          </button>
        </div>
      </form>
    </section>
  );
};
