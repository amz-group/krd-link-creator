import React, { useEffect, useMemo, useState } from 'react';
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
  ArrowUpRight,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogIn,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { auth } from '../firebase';
import {
  compressImageFile,
  syncUserAccount,
  updateUserAccountPhoto,
} from '../services/bioService';
import {
  PaymentOrderRecord,
  PlanTierId,
  UserSubscriptionRecord,
} from '../services/paymentService';
import { Translations } from '../i18n/translations';

interface AccountSecurityPanelProps {
  user: FirebaseUser | null;
  accountPhotoUrl?: string | null;
  activePlan: PlanTierId;
  subscription: UserSubscriptionRecord | null;
  userOrders: PaymentOrderRecord[];
  publishedPagesCount: number;
  t: Translations;
  onOpenAuthModal: () => void;
  onOpenPricing: () => void;
  onToast: (msg: string) => void;
  onUserRefreshed: () => void;
}

export const AccountSecurityPanel: React.FC<AccountSecurityPanelProps> = ({
  user,
  accountPhotoUrl,
  activePlan,
  subscription,
  userOrders,
  publishedPagesCount,
  t,
  onOpenAuthModal,
  onOpenPricing,
  onToast,
  onUserRefreshed,
}) => {
  const [accountName, setAccountName] = useState(user?.displayName || '');
  const [savingName, setSavingName] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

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

  const effectivePhoto = accountPhotoUrl || user?.photoURL || '';

  const pendingOrder = useMemo(
    () => userOrders.find((o) => o.status === 'pending') || null,
    [userOrders]
  );

  const hasPasswordProvider = Boolean(
    user?.providerData.some((p) => p.providerId === 'password')
  );
  const hasGoogleProvider = Boolean(
    user?.providerData.some((p) => p.providerId === 'google.com')
  );

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !user) return;

    if (!user.emailVerified) {
      onToast(t.account.verifyEmailForPhoto);
      return;
    }

    setUploadingPhoto(true);
    try {
      const compressed = await compressImageFile(file, 320, 320, 0.78);
      await updateUserAccountPhoto(user, compressed);
      onUserRefreshed();
      onToast(t.account.photoUpdatedToast);
    } catch {
      onToast(t.auth.genericError);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (!user || !user.emailVerified) return;
    setUploadingPhoto(true);
    try {
      await updateUserAccountPhoto(user, '');
      onUserRefreshed();
      onToast(t.account.photoRemovedToast);
    } catch {
      onToast(t.auth.genericError);
    } finally {
      setUploadingPhoto(false);
    }
  };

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
      if (
        code === 'auth/wrong-password' ||
        code === 'auth/invalid-credential'
      ) {
        setPassError(t.account.reauthFailed);
      } else if (code === 'auth/requires-recent-login') {
        setPassError(t.account.requiresRecentLogin);
      } else if (code === 'auth/operation-not-allowed') {
        setPassError(t.auth.providerDisabledHint);
      } else if (code === 'auth/weak-password') {
        setPassError(t.auth.passwordTooShort);
      } else {
        setPassError(
          code ? `${t.auth.genericError} (${code})` : t.auth.genericError
        );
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

  const planInfo = t.pricing.plans[activePlan];
  const isPaidPlan = activePlan === 'pro' || activePlan === 'agency';
  const PlanIcon =
    activePlan === 'agency'
      ? Building2
      : activePlan === 'pro'
        ? Crown
        : Sparkles;
  const pageQuotaText =
    activePlan === 'agency'
      ? `${publishedPagesCount} / ∞`
      : activePlan === 'pro'
        ? `${publishedPagesCount} / 10`
        : `${publishedPagesCount} / 1`;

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

        <div className="p-6 bg-[#FFFDF9] border border-[#E5D8CA] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-5">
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
    <section className="max-w-4xl space-y-7">
      <div className="pb-5 border-b border-[#E5D8CA]">
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#231914] tracking-tight">
          {t.account.sectionTitle}
        </h1>
        <p className="text-sm text-[#6E5849] mt-2 leading-relaxed">
          {t.account.sectionSubtitle}
        </p>
      </div>

      {/* 1. Visual Membership & Active Plan Showcase Card */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className={`rounded-2xl border p-6 sm:p-7 space-y-5 ${
          isPaidPlan
            ? 'bg-[#1E1510] text-[#F6EFE6] border-[#4D372B] shadow-[0_12px_36px_rgba(24,15,10,0.22)]'
            : 'bg-[#FFFDF9] text-[#231914] border-[#E5D8CA] shadow-[0_6px_24px_rgba(59,35,22,0.05)]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                isPaidPlan
                  ? 'bg-[#34241B] text-[#D4A373] border-[#5C4130]'
                  : 'bg-[#F5ECE2] text-[#7C4D32] border-[#E2D0BC]'
              }`}
            >
              <PlanIcon className="w-6 h-6" />
            </span>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    isPaidPlan ? 'text-[#D4A373]' : 'text-[#7C4D32]'
                  }`}
                >
                  {t.account.planCardKicker}
                </span>
                <span
                  className={`px-2 py-0.5 text-[11px] font-semibold rounded-md ${
                    isPaidPlan
                      ? 'bg-[#D4A373] text-[#1E1510]'
                      : 'bg-[#EFE6DC] text-[#4A2E20]'
                  }`}
                >
                  {t.pricing.activePlanLabel}
                </span>
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold mt-1">
                {planInfo.name}
              </h2>
              <p
                className={`text-xs mt-1 leading-relaxed max-w-xl ${
                  isPaidPlan ? 'text-[#C6B19E]' : 'text-[#6E5849]'
                }`}
              >
                {planInfo.tagline}
              </p>
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={onOpenPricing}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isPaidPlan
                ? 'bg-[#D4A373] hover:bg-[#E1B487] text-[#1E1510]'
                : 'bg-[#4A2E20] hover:bg-[#382217] text-[#FFFDF9]'
            }`}
          >
            <span>
              {isPaidPlan ? t.account.managePlanBtn : t.account.upgradePlanBtn}
            </span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </motion.button>
        </div>

        {/* Plan Stats Strip */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t ${
            isPaidPlan ? 'border-[#35261E]' : 'border-[#EDE2D6]'
          }`}
        >
          <div
            className={`p-3.5 rounded-xl border ${
              isPaidPlan
                ? 'bg-[#261B15] border-[#3C2B22]'
                : 'bg-[#FAF5EE] border-[#EAE0D4]'
            }`}
          >
            <span
              className={`text-[11px] block ${
                isPaidPlan ? 'text-[#A8927E]' : 'text-[#7E6757]'
              }`}
            >
              {t.account.pagesUsedLabel}
            </span>
            <span
              dir="ltr"
              className="font-mono-num text-base font-bold mt-0.5 block"
            >
              {pageQuotaText}
            </span>
          </div>

          <div
            className={`p-3.5 rounded-xl border ${
              isPaidPlan
                ? 'bg-[#261B15] border-[#3C2B22]'
                : 'bg-[#FAF5EE] border-[#EAE0D4]'
            }`}
          >
            <span
              className={`text-[11px] block ${
                isPaidPlan ? 'text-[#A8927E]' : 'text-[#7E6757]'
              }`}
            >
              {t.account.billingCycleLabel}
            </span>
            <span className="text-sm font-bold mt-0.5 block">
              {isPaidPlan
                ? subscription?.billing === 'yearly'
                  ? t.pricing.yearly
                  : t.pricing.monthly
                : t.pricing.freeForever}
            </span>
          </div>

          <div
            className={`p-3.5 rounded-xl border ${
              isPaidPlan
                ? 'bg-[#261B15] border-[#3C2B22]'
                : 'bg-[#FAF5EE] border-[#EAE0D4]'
            }`}
          >
            <span
              className={`text-[11px] block ${
                isPaidPlan ? 'text-[#A8927E]' : 'text-[#7E6757]'
              }`}
            >
              {t.account.orderRefLabel}
            </span>
            <span
              dir="ltr"
              className="font-mono-num text-sm font-bold mt-0.5 block"
            >
              {subscription?.orderId || '—'}
            </span>
          </div>
        </div>

        {/* Included Plan Features Preview */}
        <div className="space-y-2">
          <p
            className={`text-[11px] font-semibold ${
              isPaidPlan ? 'text-[#BFA995]' : 'text-[#7E6757]'
            }`}
          >
            {t.account.includedPerksLabel}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {planInfo.features.slice(0, 4).map((feat) => (
              <div
                key={feat}
                className="flex items-start gap-2 text-xs leading-relaxed"
              >
                <Check
                  className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                    isPaidPlan ? 'text-[#D4A373]' : 'text-[#7C4D32]'
                  }`}
                />
                <span
                  className={isPaidPlan ? 'text-[#EFE4D8]' : 'text-[#4A382E]'}
                >
                  {feat}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Live Pending Payment Upgrade Notice */}
        {pendingOrder && (
          <div
            className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
              isPaidPlan
                ? 'bg-[#2C1F17] border-[#6E4F37] text-[#F2D5B3]'
                : 'bg-[#FFF8EC] border-[#DFB985] text-[#6B4416]'
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs font-medium">
              <Clock className="w-4 h-4 shrink-0" />
              <span>
                {t.account.pendingOrderNotice(
                  pendingOrder.planName,
                  pendingOrder.id
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenPricing}
              className="text-xs font-bold underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              {t.account.managePlanBtn}
            </button>
          </div>
        )}
      </motion.div>

      {/* 2. Account Profile Photo, Identity & Display Name Card */}
      <div className="p-6 bg-[#FFFDF9] border border-[#E5D8CA] rounded-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          {/* Interactive Avatar Upload + Account Identity */}
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-[#F4EBE0] border-2 border-[#D4B89B] shadow-xs">
                {effectivePhoto ? (
                  <img
                    src={effectivePhoto}
                    alt={user.displayName || 'Account'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xl font-bold text-[#5C3A28]">
                    {(user.displayName || user.email || 'C')
                      .slice(0, 1)
                      .toUpperCase()}
                  </div>
                )}
              </div>

              <label
                title={
                  effectivePhoto
                    ? t.account.changePhotoBtn
                    : t.account.uploadPhotoBtn
                }
                className="absolute -bottom-1 -end-1 w-8 h-8 rounded-full bg-[#4A2E20] hover:bg-[#382217] text-[#FFFDF9] border-2 border-[#FFFDF9] flex items-center justify-center shadow-sm cursor-pointer transition-colors"
              >
                {uploadingPhoto ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Camera className="w-3.5 h-3.5" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingPhoto}
                  onChange={(e) => void handlePhotoUpload(e)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="min-w-0 space-y-1">
              <div className="text-lg font-bold text-[#231914] truncate">
                {user.displayName || user.email}
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#8C7362]">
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

              {/* Explicit Upload / Remove Photo Buttons */}
              <div className="pt-1.5 flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#4A2E20] bg-[#F5ECE2] hover:bg-[#EADBC9] border border-[#DFCBB6] rounded-lg transition-colors cursor-pointer whitespace-nowrap">
                  <Camera className="w-3.5 h-3.5 text-[#7C4D32]" />
                  <span>
                    {effectivePhoto
                      ? t.account.changePhotoBtn
                      : t.account.uploadPhotoBtn}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingPhoto}
                    onChange={(e) => void handlePhotoUpload(e)}
                    className="hidden"
                  />
                </label>

                {accountPhotoUrl && (
                  <button
                    type="button"
                    disabled={uploadingPhoto}
                    onClick={() => void handleRemovePhoto()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#991B1B] hover:bg-red-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.account.removePhotoBtn}</span>
                  </button>
                )}

                <span className="text-[11px] text-[#9A8472]">
                  {t.account.photoHint}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-medium shrink-0 self-start sm:self-center">
            {user.emailVerified ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EBF6EF] text-[#166534] border border-[#C6E6D1]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t.account.emailVerified}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFF6E6] text-[#9A5B13] border border-[#EAD0A4]">
                <MailCheck className="w-3.5 h-3.5" />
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
          className="pt-5 border-t border-[#EFE5D8] flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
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

      {/* 3. Password Management Form */}
      <form
        onSubmit={(e) => void handlePasswordSubmit(e)}
        className="p-6 bg-[#FFFDF9] border border-[#E5D8CA] rounded-2xl space-y-5"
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
            {showPass ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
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
