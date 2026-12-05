import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Crown,
  Image as ImageIcon,
  Loader2,
  MailCheck,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Upload,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import { compressImageFile } from '../services/bioService';
import {
  BillingCycle,
  cancelUserPaymentOrder,
  CurrencyCode,
  PaidPlanTierId,
  PaymentConfig,
  PaymentOrderRecord,
  PaymentOrderStatus,
  PlanTierId,
  submitPaymentOrder,
  WalletMethodId,
} from '../services/paymentService';

export type { PlanTierId };

type PaymentMethodId = WalletMethodId | 'card';

interface PricingViewProps {
  activePlan: PlanTierId;
  activeHandle: string;
  userId?: string | null;
  userEmail?: string | null;
  emailVerified?: boolean;
  userOrders: PaymentOrderRecord[];
  paymentConfig: PaymentConfig;
  isAdmin?: boolean;
  dir: 'ltr' | 'rtl';
  t: Translations;
  onSelectPlan: (planId: PlanTierId, planName: string) => void;
  onRequireAuth: () => void;
  onOpenAccount: () => void;
  onOpenAdminOrders?: () => void;
  onToast: (msg: string) => void;
}

const PRICE_TABLE: Record<
  PlanTierId,
  Record<CurrencyCode, Record<BillingCycle, string>>
> = {
  starter: {
    IQD: { monthly: '0 IQD', yearly: '0 IQD' },
    USD: { monthly: '$0', yearly: '$0' },
  },
  pro: {
    IQD: { monthly: '15,000 IQD', yearly: '12,000 IQD' },
    USD: { monthly: '$10', yearly: '$8' },
  },
  agency: {
    IQD: { monthly: '45,000 IQD', yearly: '36,000 IQD' },
    USD: { monthly: '$30', yearly: '$24' },
  },
};

const TOTAL_DUE_TABLE: Record<
  PlanTierId,
  Record<CurrencyCode, Record<BillingCycle, string>>
> = {
  starter: {
    IQD: { monthly: '0 IQD', yearly: '0 IQD' },
    USD: { monthly: '$0', yearly: '$0' },
  },
  pro: {
    IQD: { monthly: '15,000 IQD', yearly: '144,000 IQD' },
    USD: { monthly: '$10', yearly: '$96' },
  },
  agency: {
    IQD: { monthly: '45,000 IQD', yearly: '432,000 IQD' },
    USD: { monthly: '$30', yearly: '$288' },
  },
};

function generateOrderCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'CL-';
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export const PricingView: React.FC<PricingViewProps> = ({
  activePlan,
  activeHandle,
  userId,
  userEmail,
  emailVerified = false,
  userOrders,
  paymentConfig,
  isAdmin,
  dir,
  t,
  onSelectPlan,
  onRequireAuth,
  onOpenAccount,
  onOpenAdminOrders,
  onToast,
}) => {
  const [billing, setBilling] = useState<BillingCycle>('monthly');
  const [currency, setCurrency] = useState<CurrencyCode>('IQD');

  const [checkoutPlan, setCheckoutPlan] = useState<PaidPlanTierId | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<1 | 2>(1);
  const [orderCode, setOrderCode] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('fib');
  const [contactPhone, setContactPhone] = useState('');
  const [note, setNote] = useState(activeHandle ? `@${activeHandle}` : '');

  const [transactionRef, setTransactionRef] = useState('');
  const [receiptPreview, setReceiptPreview] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<'code' | 'account' | null>(null);

  // Card display fields (never submitted without real server gateway)
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  const paymentMethods = useMemo<
    Array<{
      id: PaymentMethodId;
      label: string;
      number: string;
      name: string;
    }>
  >(
    () => [
      {
        id: 'fib',
        label: 'FIB (First Iraqi Bank)',
        number: paymentConfig.fibNumber,
        name: paymentConfig.fibName,
      },
      {
        id: 'fastpay',
        label: 'FastPay',
        number: paymentConfig.fastpayNumber,
        name: paymentConfig.fastpayName,
      },
      {
        id: 'zaincash',
        label: 'ZainCash',
        number: paymentConfig.zaincashNumber,
        name: paymentConfig.zaincashName,
      },
      {
        id: 'card',
        label: 'Visa / Mastercard',
        number: '',
        name: '',
      },
    ],
    [paymentConfig]
  );

  const pendingOrder = useMemo(
    () => userOrders.find((o) => o.status === 'pending') || null,
    [userOrders]
  );

  const latestRejectedOrder = useMemo(() => {
    if (pendingOrder) return null;
    const latest = userOrders[0];
    return latest && latest.status === 'rejected' ? latest : null;
  }, [userOrders, pendingOrder]);

  const plans: Array<{
    id: PlanTierId;
    featured?: boolean;
    icon: React.FC<{ className?: string }>;
    data: { name: string; tagline: string; features: string[] };
  }> = [
    {
      id: 'starter',
      icon: Sparkles,
      data: t.pricing.plans.starter,
    },
    {
      id: 'pro',
      featured: true,
      icon: Crown,
      data: t.pricing.plans.pro,
    },
    {
      id: 'agency',
      icon: Building2,
      data: t.pricing.plans.agency,
    },
  ];

  const openCheckoutModal = (planId: PaidPlanTierId) => {
    if (!userId || !userEmail) {
      onToast(t.pricing.signInRequiredToPay);
      onRequireAuth();
      return;
    }
    if (!emailVerified) {
      onToast(t.pricing.verifyEmailToPayTitle);
      onOpenAccount();
      return;
    }
    setCheckoutPlan(planId);
    setCheckoutStep(1);
    setOrderCode(generateOrderCode());
    setTransactionRef('');
    setReceiptPreview('');
    setFormError('');
    setCopiedKey(null);
    setNote(activeHandle ? `@${activeHandle}` : '');
  };

  const closeCheckoutModal = () => {
    if (submitting) return;
    setCheckoutPlan(null);
    setCheckoutStep(1);
    setFormError('');
  };

  const handlePlanButton = (planId: PlanTierId) => {
    if (planId === 'starter') {
      if (activePlan === 'starter') {
        onSelectPlan('starter', t.pricing.plans.starter.name);
      }
      return;
    }
    openCheckoutModal(planId);
  };

  const handleProceedToStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactPhone.trim()) return;
    setFormError('');
    setCheckoutStep(2);
  };

  const handleReceiptUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 680, 920, 0.7, 140000);
      setReceiptPreview(compressed);
      setFormError('');
    } catch {
      // Ignore invalid image
    }
    e.target.value = '';
  };

  const handleCopyText = (text: string, key: 'code' | 'account') => {
    try {
      void navigator.clipboard.writeText(text);
      setCopiedKey(key);
      if (key === 'account') {
        onToast(t.pricing.copiedAccountToast);
      }
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const handleSubmitPaymentVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutPlan || !userId || !userEmail) return;

    if (paymentMethod === 'card') {
      setFormError(t.pricing.cardGatewayNotice);
      return;
    }

    if (!transactionRef.trim() && !receiptPreview) {
      setFormError(t.pricing.missingRefError);
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      const planName = t.pricing.plans[checkoutPlan].name;
      const dueAmount = TOTAL_DUE_TABLE[checkoutPlan][currency][billing];

      await submitPaymentOrder({
        orderId: orderCode,
        userId,
        userEmail,
        userHandle: activeHandle,
        planId: checkoutPlan,
        planName,
        billing,
        currency,
        amount: dueAmount,
        method: paymentMethod,
        phone: contactPhone,
        note,
        transactionRef,
        receiptUrl: receiptPreview || undefined,
      });

      setCheckoutPlan(null);
      setCheckoutStep(1);
      onToast(t.pricing.paymentSubmittedToast(orderCode));
    } catch {
      setFormError(t.pricing.submitFailedError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelPendingOrder = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      await cancelUserPaymentOrder(orderId);
      onToast(t.pricing.orderCancelledToast);
    } catch {
      onToast(t.pricing.submitFailedError);
    } finally {
      setCancellingId(null);
    }
  };

  const selectedMethodObj =
    paymentMethods.find((m) => m.id === paymentMethod) || paymentMethods[0];

  const fieldInput =
    'w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-xl text-[#0B132B] placeholder:text-[#64748B] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-colors';

  const orderStatusBadge = (status: PaymentOrderStatus) => {
    if (status === 'approved') {
      return {
        label: t.adminOrders.statusApproved,
        cls: 'bg-[#E9F5EE] text-[#1D5E3A] border-[#BBE0CA]',
        Icon: CheckCircle2,
      };
    }
    if (status === 'rejected') {
      return {
        label: t.adminOrders.statusRejected,
        cls: 'bg-red-50 text-[#991B1B] border-red-200',
        Icon: XCircle,
      };
    }
    if (status === 'cancelled') {
      return {
        label: t.adminOrders.statusCancelled,
        cls: 'bg-[#EEF3FA] text-[#475569] border-[#CBD5E1]',
        Icon: X,
      };
    }
    return {
      label: t.adminOrders.statusPending,
      cls: 'bg-[#FEF9C3] text-[#925E0A] border-[#FACC15]',
      Icon: Clock,
    };
  };

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="pb-6 border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3 flex-wrap">
            <p className="text-xs font-semibold text-[#B47B12]">
              {t.pricing.kicker}
            </p>
            {isAdmin && onOpenAdminOrders && (
              <button
                type="button"
                onClick={onOpenAdminOrders}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#EAB308]" />
                <span>{t.nav.adminOrders}</span>
              </button>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B132B] mt-1 tracking-tight">
            {t.pricing.title}
          </h1>
          <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
            {t.pricing.subtitle}
          </p>
        </div>

        {/* Billing Cycle & Currency Segmented Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            className="inline-flex items-center p-1 bg-white rounded-xl border border-[#E2E8F0]"
            role="group"
            aria-label="Billing cycle"
          >
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                billing === 'monthly'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#475569] hover:text-[#0B132B]'
              }`}
            >
              {t.pricing.monthly}
            </button>
            <button
              type="button"
              onClick={() => setBilling('yearly')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                billing === 'yearly'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#475569] hover:text-[#0B132B]'
              }`}
            >
              <span>{t.pricing.yearly}</span>
              <span
                className={`text-[11px] font-bold ${
                  billing === 'yearly' ? 'text-[#EAB308]' : 'text-[#B47B12]'
                }`}
              >
                {t.pricing.saveBadge}
              </span>
            </button>
          </div>

          <div
            className="inline-flex items-center p-1 bg-white rounded-xl border border-[#E2E8F0]"
            role="group"
            aria-label="Currency"
          >
            {(['IQD', 'USD'] as CurrencyCode[]).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrency(curr)}
                className={`px-3 py-1.5 text-xs font-mono-num font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  currency === curr
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#475569] hover:text-[#0B132B]'
                }`}
              >
                {curr}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Email Verification Gate Banner */}
      {userId && !emailVerified && (
        <div className="p-4 sm:p-5 rounded-2xl bg-[#FEFCE8] border border-[#FDE047] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#FEF08A] text-[#925E0A] flex items-center justify-center shrink-0 mt-0.5">
              <MailCheck className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-[#0B132B]">
                {t.pricing.verifyEmailToPayTitle}
              </h3>
              <p className="text-xs text-[#645020] mt-0.5 leading-relaxed">
                {t.pricing.verifyEmailToPayDesc}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAccount}
            className="px-4 py-2 text-xs font-semibold text-[#FFFFFF] bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {t.pricing.goToVerifyBtn}
          </button>
        </div>
      )}

      {/* Live Firestore Pending Payment Verification Banner */}
      <AnimatePresence>
        {pendingOrder && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="p-4 sm:p-5 rounded-2xl bg-[#FEFCE8] border border-[#FACC15] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-[#FEF08A] text-[#925E0A] flex items-center justify-center shrink-0 mt-0.5">
                <Clock className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-bold text-[#0B132B]">
                    {t.pricing.pendingStatusTitle}
                  </h3>
                  <span
                    dir="ltr"
                    className="px-2 py-0.5 text-[11px] font-mono-num font-bold bg-[#0B132B] text-[#F8FAFC] rounded-md"
                  >
                    {pendingOrder.id}
                  </span>
                  <span
                    dir="ltr"
                    className="text-xs font-mono-num font-semibold text-[#925E0A]"
                  >
                    {pendingOrder.amount}
                  </span>
                </div>
                <p className="text-xs text-[#645020] mt-1 leading-relaxed">
                  {t.pricing.pendingStatusDesc(
                    pendingOrder.planName,
                    pendingOrder.id
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopyText(pendingOrder.id, 'code')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#2563EB] bg-white hover:bg-[#EBF2FC] border border-[#FDE047] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedKey === 'code' ? (
                  <Check className="w-3.5 h-3.5 text-[#2563EB]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span dir="ltr" className="font-mono-num">
                  {pendingOrder.id}
                </span>
              </button>
              <button
                type="button"
                disabled={cancellingId === pendingOrder.id}
                onClick={() => void handleCancelPendingOrder(pendingOrder.id)}
                className="px-3 py-2 text-xs font-semibold text-[#991B1B] bg-white hover:bg-red-50 border border-[#EBCBCB] disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.pricing.cancelOrderBtn}
              </button>
            </div>
          </motion.div>
        )}

        {latestRejectedOrder && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="p-4 sm:p-5 rounded-2xl bg-red-50/90 border border-red-200 flex items-start gap-3.5"
          >
            <XCircle className="w-5 h-5 text-[#991B1B] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-[#7F1D1D]">
                {t.pricing.rejectedStatusTitle} ({latestRejectedOrder.id})
              </h3>
              <p className="text-xs text-[#991B1B] mt-1 leading-relaxed">
                {t.pricing.rejectedStatusDesc(
                  latestRejectedOrder.planName,
                  latestRejectedOrder.adminNote || ''
                )}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3-Column Package Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {plans.map((plan, idx) => {
          const Icon = plan.icon;
          const isCurrent = activePlan === plan.id;
          const isIncludedStarter =
            plan.id === 'starter' && activePlan !== 'starter';
          const isPending = pendingOrder?.planId === plan.id;
          const priceStr = PRICE_TABLE[plan.id][currency][billing];
          const isFeatured = Boolean(plan.featured);

          return (
            <motion.article
              key={plan.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.22,
                delay: idx * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`flex flex-col rounded-2xl border p-6 sm:p-7 transition-shadow ${
                isFeatured
                  ? 'bg-[#0A1128] text-white border-[#1B2B5C] shadow-[0_14px_34px_rgba(10,17,40,0.16)]'
                  : 'bg-white text-[#0B132B] border-[#E2E8F0] shadow-[0_2px_12px_rgba(10,17,40,0.03)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isFeatured
                        ? 'bg-[#14244F] text-[#EAB308]'
                        : 'bg-[#EEF3FA] text-[#B47B12]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <h2 className="text-xl font-bold tracking-tight">
                    {plan.data.name}
                  </h2>
                </div>

                {isPending ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#EAB308] whitespace-nowrap">
                    <Clock className="w-3 h-3" />
                    <span>{t.pricing.pendingBtnLabel}</span>
                  </span>
                ) : isCurrent ? (
                  <span
                    className={`text-[11px] font-semibold whitespace-nowrap ${
                      isFeatured ? 'text-[#EAB308]' : 'text-[#B47B12]'
                    }`}
                  >
                    {t.pricing.activePlanLabel}
                  </span>
                ) : isFeatured ? (
                  <span className="text-[11px] font-semibold text-[#EAB308] whitespace-nowrap">
                    {t.pricing.recommended}
                  </span>
                ) : null}
              </div>

              <p
                className={`mt-2.5 text-xs leading-relaxed ${
                  isFeatured ? 'text-[#CBD5E1]' : 'text-[#475569]'
                }`}
              >
                {plan.data.tagline}
              </p>

              {/* Price Display */}
              <div
                className={`mt-6 pb-6 border-b ${
                  isFeatured ? 'border-[#1A2E66]' : 'border-[#E2EAF5]'
                }`}
              >
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span
                    dir="ltr"
                    className="font-mono-num text-3xl font-bold tracking-tight"
                  >
                    {priceStr}
                  </span>
                  {plan.id !== 'starter' && (
                    <span
                      className={`text-xs ${
                        isFeatured ? 'text-[#CBD5E1]' : 'text-[#64748B]'
                      }`}
                    >
                      {t.pricing.perMonth}
                    </span>
                  )}
                </div>
                <p
                  className={`mt-1 text-[11px] ${
                    isFeatured ? 'text-[#94A3B8]' : 'text-[#64748B]'
                  }`}
                >
                  {plan.id === 'starter'
                    ? t.pricing.freeForever
                    : billing === 'yearly'
                      ? `${t.pricing.billedYearly} (${TOTAL_DUE_TABLE[plan.id][currency].yearly})`
                      : t.pricing.monthly}
                </p>
              </div>

              {/* Feature List */}
              <ul className="mt-6 space-y-3 flex-1">
                {plan.data.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-xs leading-relaxed"
                  >
                    <Check
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isFeatured ? 'text-[#EAB308]' : 'text-[#B47B12]'
                      }`}
                    />
                    <span
                      className={
                        isFeatured ? 'text-[#E6ECF5]' : 'text-[#334155]'
                      }
                    >
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Action CTA */}
              <div className="mt-7">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  disabled={isCurrent || isPending || isIncludedStarter}
                  onClick={() => handlePlanButton(plan.id)}
                  className={`w-full py-3 px-4 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${
                    isCurrent || isIncludedStarter
                      ? isFeatured
                        ? 'bg-[#162859] text-[#CBD5E1] cursor-default'
                        : 'bg-[#E8EFFA] text-[#475569] cursor-default'
                      : isPending
                        ? isFeatured
                          ? 'bg-[#1B3069] text-[#FACC15] border border-[#3B5BB5] cursor-default'
                          : 'bg-[#FEF9C3] text-[#925E0A] border border-[#FACC15] cursor-default'
                        : isFeatured
                          ? 'bg-[#EAB308] hover:bg-[#FACC15] text-[#0A1128] cursor-pointer'
                          : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white cursor-pointer'
                  }`}
                >
                  {isPending && <Clock className="w-3.5 h-3.5" />}
                  <span>
                    {isCurrent
                      ? t.pricing.currentPlanBtn
                      : isIncludedStarter
                        ? t.pricing.includedPlanBtn
                        : isPending
                          ? t.pricing.pendingBtnLabel
                          : t.pricing.choosePlan}
                  </span>
                </motion.button>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Supported Local & Global Payment Methods Strip */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-xs text-[#0B132B]">
          <Wallet className="w-4 h-4 text-[#B47B12] shrink-0" />
          <span className="font-semibold">{t.pricing.paymentMethodLabel}:</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#475569]">
          {paymentMethods.map((m, idx) => (
            <React.Fragment key={m.id}>
              {idx > 0 && (
                <span aria-hidden="true" className="text-[#94A3B8]">
                  ·
                </span>
              )}
              <span dir="ltr" className="font-latin">
                {m.label}
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Customer Payment Orders History */}
      {userId && userOrders.length > 0 && (
        <section className="rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6ECF5]">
            <div className="flex items-center gap-2">
              <ReceiptText className="w-4 h-4 text-[#B47B12]" />
              <h2 className="text-sm font-bold text-[#0B132B]">
                {t.pricing.orderHistoryTitle}
              </h2>
            </div>
            <span className="text-[11px] font-mono-num text-[#64748B]">
              {userOrders.length}
            </span>
          </div>

          <div className="divide-y divide-[#E6ECF5]">
            {userOrders.map((order) => {
              const badge = orderStatusBadge(order.status);
              const StatusIcon = badge.Icon;
              return (
                <div
                  key={order.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        dir="ltr"
                        className="font-mono-num text-xs font-bold text-[#0B132B]"
                      >
                        {order.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-md border ${badge.cls}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        <span>{badge.label}</span>
                      </span>
                      <span className="text-xs font-semibold text-[#334155]">
                        {order.planName}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#64748B]">
                      <span dir="ltr" className="font-mono-num">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                      {' · '}
                      <span className="uppercase">{order.method}</span>
                      {order.adminNote ? ` · ${order.adminNote}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      dir="ltr"
                      className="font-mono-num text-sm font-bold text-[#2563EB]"
                    >
                      {order.amount}
                    </span>
                    {order.status === 'pending' && (
                      <button
                        type="button"
                        disabled={cancellingId === order.id}
                        onClick={() => void handleCancelPendingOrder(order.id)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-[#991B1B] bg-red-50 hover:bg-red-100 border border-red-200 rounded-md cursor-pointer"
                      >
                        {t.pricing.cancelOrderBtn}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 2-Step Real Firestore Payment Checkout & Verification Modal */}
      <AnimatePresence>
        {checkoutPlan && (
          <div
            dir={dir}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeCheckoutModal}
              className="fixed inset-0 bg-[#060B1A]/72 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-2xl space-y-5"
            >
              {/* Modal Top Bar */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-[#B47B12]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>
                      {checkoutStep === 1
                        ? t.pricing.step1Title
                        : t.pricing.step2Title}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0B132B] tracking-tight mt-0.5">
                    {t.pricing.modalTitle}
                  </h3>
                  <p className="text-xs text-[#475569] mt-0.5">
                    {t.pricing.modalSubtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeCheckoutModal}
                  aria-label={t.pricing.cancelBtn}
                  className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0B132B] hover:bg-[#EEF3FA] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Progress Bar (Step 1 / Step 2) */}
              <div className="grid grid-cols-2 gap-2">
                <div className="h-1.5 rounded-full bg-[#2563EB]" />
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    checkoutStep === 2 ? 'bg-[#2563EB]' : 'bg-[#E2E8F0]'
                  }`}
                />
              </div>

              {/* Order Summary Box */}
              <div className="p-4 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#0B132B]">
                    {t.pricing.plans[checkoutPlan].name}
                  </p>
                  <p className="text-xs text-[#475569] mt-0.5">
                    {billing === 'yearly' ? t.pricing.yearly : t.pricing.monthly}
                    {userEmail ? ` · ${userEmail}` : ''}
                  </p>
                </div>
                <div className="text-end">
                  <span
                    dir="ltr"
                    className="font-mono-num text-lg font-bold text-[#0B132B] block"
                  >
                    {TOTAL_DUE_TABLE[checkoutPlan][currency][billing]}
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    {t.pricing.transferAmountLabel}
                  </span>
                </div>
              </div>

              {/* STEP 1: Choose Payment Method & Contact */}
              {checkoutStep === 1 ? (
                <form onSubmit={handleProceedToStep2} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-2">
                      {t.pricing.paymentMethodLabel}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {paymentMethods.map((m) => {
                        const active = paymentMethod === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setPaymentMethod(m.id)}
                            className={`flex items-center gap-2 px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer text-start ${
                              active
                                ? 'bg-[#2563EB] text-[#FFFFFF] border-[#2563EB]'
                                : 'bg-white text-[#1E293B] border-[#CBD5E1] hover:bg-[#EBF2FC]'
                            }`}
                          >
                            <CreditCard className="w-3.5 h-3.5 shrink-0" />
                            <span dir="ltr" className="truncate font-latin">
                              {m.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      {t.pricing.contactPhoneLabel}
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder={t.pricing.contactPhonePlaceholder}
                      className={`${fieldInput} font-latin text-left`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      {t.pricing.noteLabel}
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder={t.pricing.notePlaceholder}
                      className={fieldInput}
                    />
                  </div>

                  <div className="pt-2 flex items-center gap-2.5">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 px-4 text-xs font-semibold text-[#FFFFFF] bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
                    >
                      {t.pricing.continueToPayBtn}
                    </button>
                    <button
                      type="button"
                      onClick={closeCheckoutModal}
                      className="py-2.5 px-4 text-xs font-medium text-[#334155] bg-[#E8EFFA] hover:bg-[#DCE4F0] rounded-lg transition-colors cursor-pointer"
                    >
                      {t.pricing.cancelBtn}
                    </button>
                  </div>
                </form>
              ) : (
                /* STEP 2: Payment Execution & Verification Proof */
                <form
                  onSubmit={(e) => void handleSubmitPaymentVerification(e)}
                  className="space-y-4"
                >
                  {paymentMethod === 'card' ? (
                    <div className="space-y-3.5">
                      <div className="p-3.5 rounded-xl bg-[#FEFCE8] border border-[#FDE047] flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 text-[#925E0A] shrink-0 mt-0.5" />
                        <p className="text-xs text-[#784D0C] leading-relaxed">
                          {t.pricing.cardGatewayNotice}
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#334155] mb-1">
                          {t.pricing.cardHolderLabel}
                        </label>
                        <input
                          type="text"
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                          placeholder="Full name on card"
                          className={fieldInput}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#334155] mb-1">
                          {t.pricing.cardNumberLabel}
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          inputMode="numeric"
                          maxLength={19}
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4532 •••• •••• ••••"
                          className={`${fieldInput} font-mono-num text-left`}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#334155] mb-1">
                            {t.pricing.cardExpiryLabel}
                          </label>
                          <input
                            type="text"
                            dir="ltr"
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="MM/YY"
                            className={`${fieldInput} font-mono-num text-left`}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#334155] mb-1">
                            {t.pricing.cardCvcLabel}
                          </label>
                          <input
                            type="password"
                            dir="ltr"
                            maxLength={4}
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value)}
                            placeholder="•••"
                            className={`${fieldInput} font-mono-num text-left`}
                          />
                        </div>
                      </div>

                      <div className="pt-2 flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentMethod('fib');
                            setFormError('');
                          }}
                          className="flex-1 py-2.5 px-4 text-xs font-semibold text-[#FFFFFF] bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
                        >
                          FIB / FastPay / ZainCash
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCheckoutStep(1);
                            setFormError('');
                          }}
                          className="inline-flex items-center gap-1 py-2.5 px-4 text-xs font-medium text-[#334155] bg-[#E8EFFA] hover:bg-[#DCE4F0] rounded-lg transition-colors cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          <span>{t.pricing.backBtn}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Local Wallet / Bank Transfer Step (FIB, FastPay, ZainCash) */
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl bg-[#0A1128] text-[#F8FAFC] border border-[#1E3269] space-y-3">
                        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#1E3269]">
                          <span className="text-xs font-semibold text-[#EAB308]">
                            {selectedMethodObj.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyText(orderCode, 'code')}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono-num font-bold bg-[#162859] hover:bg-[#1E3A8A] text-[#F8FAFC] rounded-md border border-[#2E4C9E] cursor-pointer"
                          >
                            {copiedKey === 'code' ? (
                              <Check className="w-3 h-3 text-[#EAB308]" />
                            ) : (
                              <Copy className="w-3 h-3 text-[#EAB308]" />
                            )}
                            <span dir="ltr">{orderCode}</span>
                          </button>
                        </div>

                        <div className="space-y-2.5 text-xs">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-[#94A3B8]">
                              {t.pricing.orderCodeLabel}:
                            </span>
                            <span
                              dir="ltr"
                              className="font-mono-num font-bold text-[#F8FAFC]"
                            >
                              {orderCode}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-3">
                            <span className="text-[#94A3B8]">
                              {t.pricing.transferToLabel}:
                            </span>
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="text-end min-w-0">
                                <span
                                  dir="ltr"
                                  className="font-mono-num font-bold text-[#FACC15] block"
                                >
                                  {selectedMethodObj.number}
                                </span>
                                <span className="text-[10px] text-[#94A3B8] block truncate">
                                  {selectedMethodObj.name}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyText(
                                    selectedMethodObj.number,
                                    'account'
                                  )
                                }
                                title={t.pricing.copyAccountBtn}
                                className="p-1.5 rounded-md bg-[#162859] hover:bg-[#1E3A8A] border border-[#2E4C9E] text-[#EAB308] cursor-pointer shrink-0"
                              >
                                {copiedKey === 'account' ? (
                                  <Check className="w-3.5 h-3.5" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-3">
                            <span className="text-[#94A3B8]">
                              {t.pricing.transferAmountLabel}:
                            </span>
                            <span
                              dir="ltr"
                              className="font-mono-num font-bold text-sm text-[#EAB308]"
                            >
                              {TOTAL_DUE_TABLE[checkoutPlan][currency][billing]}
                            </span>
                          </div>
                        </div>

                        <p className="text-[11px] text-[#94A3B8] pt-2 border-t border-[#1E3269] leading-relaxed">
                          {t.pricing.transferInstructions}
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#334155] mb-1">
                          {t.pricing.transactionRefLabel}
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={transactionRef}
                          onChange={(e) => {
                            setTransactionRef(e.target.value);
                            setFormError('');
                          }}
                          placeholder={t.pricing.transactionRefPlaceholder}
                          className={`${fieldInput} font-mono-num text-left`}
                        />
                      </div>

                      <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F4F7FB] border border-[#DCE4F0]">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {receiptPreview ? (
                            <img
                              src={receiptPreview}
                              alt="Receipt"
                              className="w-10 h-10 rounded-lg object-cover border border-[#CBD5E1] shrink-0"
                            />
                          ) : (
                            <span className="w-10 h-10 rounded-lg bg-[#E6ECF5] text-[#B47B12] flex items-center justify-center shrink-0">
                              <ImageIcon className="w-4 h-4" />
                            </span>
                          )}
                          <span className="text-xs font-medium text-[#334155] truncate">
                            {receiptPreview
                              ? t.pricing.receiptAttached
                              : t.pricing.uploadReceiptLabel}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#2563EB] bg-white hover:bg-[#EFF6FF] border border-[#CBD5E1] rounded-lg cursor-pointer whitespace-nowrap">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{t.menuBuilder.uploadPhoto}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => void handleReceiptUpload(e)}
                              className="hidden"
                            />
                          </label>
                          {receiptPreview && (
                            <button
                              type="button"
                              onClick={() => setReceiptPreview('')}
                              className="p-1.5 text-[#64748B] hover:text-[#991B1B] cursor-pointer"
                              aria-label="Remove receipt"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {formError && (
                        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#991B1B] flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{formError}</span>
                        </div>
                      )}

                      <div className="pt-2 flex items-center gap-2.5">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-[#FFFFFF] bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                        >
                          {submitting && (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          )}
                          <span>{t.pricing.submitReceiptBtn}</span>
                        </button>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => {
                            setCheckoutStep(1);
                            setFormError('');
                          }}
                          className="inline-flex items-center gap-1 py-2.5 px-4 text-xs font-medium text-[#334155] bg-[#E8EFFA] hover:bg-[#DCE4F0] rounded-lg transition-colors cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          <span>{t.pricing.backBtn}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
