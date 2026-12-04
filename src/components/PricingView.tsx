import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Building2,
  Check,
  CreditCard,
  Crown,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { Translations } from '../i18n/translations';

export type PlanTierId = 'starter' | 'pro' | 'agency';
type BillingCycle = 'monthly' | 'yearly';
type CurrencyCode = 'IQD' | 'USD';

interface PricingViewProps {
  activePlan: PlanTierId;
  activeHandle: string;
  userEmail?: string | null;
  dir: 'ltr' | 'rtl';
  t: Translations;
  onSelectPlan: (planId: PlanTierId, planName: string) => void;
}

const PAYMENT_METHODS = [
  { id: 'fib', label: 'FIB (First Iraqi Bank)' },
  { id: 'fastpay', label: 'FastPay' },
  { id: 'zaincash', label: 'ZainCash' },
  { id: 'card', label: 'Visa / Mastercard' },
] as const;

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

export const PricingView: React.FC<PricingViewProps> = ({
  activePlan,
  activeHandle,
  userEmail,
  dir,
  t,
  onSelectPlan,
}) => {
  const [billing, setBilling] = useState<BillingCycle>('monthly');
  const [currency, setCurrency] = useState<CurrencyCode>('IQD');
  const [checkoutPlan, setCheckoutPlan] = useState<PlanTierId | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('fib');
  const [contactPhone, setContactPhone] = useState('');
  const [note, setNote] = useState(activeHandle ? `@${activeHandle}` : '');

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

  const handlePlanButton = (planId: PlanTierId) => {
    if (planId === 'starter') {
      onSelectPlan('starter', t.pricing.plans.starter.name);
      return;
    }
    setCheckoutPlan(planId);
  };

  const handleConfirmCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutPlan) return;
    const planName = t.pricing.plans[checkoutPlan].name;
    onSelectPlan(checkoutPlan, planName);
    setCheckoutPlan(null);
  };

  const fieldInput =
    'w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCCEC0] rounded-lg text-[#231914] placeholder:text-[#A48E7B] focus:outline-none focus:border-[#5C3A28] focus:ring-2 focus:ring-[#5C3A28]/14 transition-colors';

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="pb-6 border-b border-[#E5D8CA] flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#7C4D32]">
            {t.pricing.kicker}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#231914] mt-1 tracking-tight">
            {t.pricing.title}
          </h1>
          <p className="text-sm text-[#6E5849] mt-2 leading-relaxed">
            {t.pricing.subtitle}
          </p>
        </div>

        {/* Billing Cycle & Currency Segmented Controls */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div
            className="inline-flex items-center p-1 bg-[#EFE6DC] rounded-xl border border-[#E5D8CA]"
            role="group"
            aria-label="Billing cycle"
          >
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                billing === 'monthly'
                  ? 'bg-[#FFFDF9] text-[#231914] shadow-xs'
                  : 'text-[#6E5849] hover:text-[#231914]'
              }`}
            >
              {t.pricing.monthly}
            </button>
            <button
              type="button"
              onClick={() => setBilling('yearly')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                billing === 'yearly'
                  ? 'bg-[#FFFDF9] text-[#231914] shadow-xs'
                  : 'text-[#6E5849] hover:text-[#231914]'
              }`}
            >
              <span>{t.pricing.yearly}</span>
              <span className="text-[11px] font-bold text-[#7C4D32]">
                {t.pricing.saveBadge}
              </span>
            </button>
          </div>

          <div
            className="inline-flex items-center p-1 bg-[#EFE6DC] rounded-xl border border-[#E5D8CA]"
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
                    ? 'bg-[#4A2E20] text-[#FFFDF9]'
                    : 'text-[#6E5849] hover:text-[#231914]'
                }`}
              >
                {curr}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3-Column Package Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {plans.map((plan, idx) => {
          const Icon = plan.icon;
          const isCurrent = activePlan === plan.id;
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
                  ? 'bg-[#1E1510] text-[#F6EFE6] border-[#4D372B] shadow-lg'
                  : 'bg-[#FFFDF9]/95 backdrop-blur-sm text-[#231914] border-[#E5D8CA]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isFeatured
                        ? 'bg-[#34241B] text-[#D4A373]'
                        : 'bg-[#F4EBE0] text-[#4A2E20]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <h2 className="font-editorial text-2xl font-bold">
                    {plan.data.name}
                  </h2>
                </div>

                {isFeatured ? (
                  <span className="text-[11px] font-semibold text-[#D4A373] whitespace-nowrap">
                    {t.pricing.recommended}
                  </span>
                ) : isCurrent ? (
                  <span className="text-[11px] font-semibold text-[#7C4D32] whitespace-nowrap">
                    {t.pricing.activePlanLabel}
                  </span>
                ) : null}
              </div>

              <p
                className={`mt-2.5 text-xs leading-relaxed ${
                  isFeatured ? 'text-[#C6B19E]' : 'text-[#6E5849]'
                }`}
              >
                {plan.data.tagline}
              </p>

              {/* Price Display */}
              <div
                className={`mt-6 pb-6 border-b ${
                  isFeatured ? 'border-[#35261E]' : 'border-[#EDE2D6]'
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
                        isFeatured ? 'text-[#BFA995]' : 'text-[#7E6757]'
                      }`}
                    >
                      {t.pricing.perMonth}
                    </span>
                  )}
                </div>
                <p
                  className={`mt-1 text-[11px] ${
                    isFeatured ? 'text-[#9E8875]' : 'text-[#8C7362]'
                  }`}
                >
                  {plan.id === 'starter'
                    ? t.pricing.freeForever
                    : billing === 'yearly'
                      ? t.pricing.billedYearly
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
                        isFeatured ? 'text-[#D4A373]' : 'text-[#7C4D32]'
                      }`}
                    />
                    <span
                      className={
                        isFeatured ? 'text-[#EFE4D8]' : 'text-[#4A382E]'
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
                  disabled={isCurrent}
                  onClick={() => handlePlanButton(plan.id)}
                  className={`w-full py-3 px-4 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap ${
                    isCurrent
                      ? isFeatured
                        ? 'bg-[#34241B] text-[#BFA995] cursor-default'
                        : 'bg-[#EFE6DC] text-[#6E5849] cursor-default'
                      : isFeatured
                        ? 'bg-[#D4A373] hover:bg-[#DFB285] text-[#1E1510] cursor-pointer'
                        : 'bg-[#4A2E20] hover:bg-[#382217] text-[#FFFDF9] cursor-pointer'
                  }`}
                >
                  {isCurrent ? t.pricing.currentPlanBtn : t.pricing.choosePlan}
                </motion.button>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Supported Local & Global Payment Methods Strip */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFDF9]/92 backdrop-blur-sm border border-[#E5D8CA] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-xs text-[#523E32]">
          <Wallet className="w-4 h-4 text-[#7C4D32] shrink-0" />
          <span className="font-semibold">{t.pricing.paymentMethodLabel}:</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#6E5849]">
          {PAYMENT_METHODS.map((m, idx) => (
            <React.Fragment key={m.id}>
              {idx > 0 && (
                <span aria-hidden="true" className="text-[#C8B7A6]">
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

      {/* Plan Activation Modal */}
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
              onClick={() => setCheckoutPlan(null)}
              className="fixed inset-0 bg-[#140D09]/70 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-[#FFFDF9] border border-[#E5D8CA] p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-editorial text-2xl font-bold text-[#231914]">
                    {t.pricing.modalTitle}
                  </h3>
                  <p className="text-xs text-[#6E5849] mt-1">
                    {t.pricing.modalSubtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckoutPlan(null)}
                  aria-label={t.pricing.cancelBtn}
                  className="p-1.5 rounded-lg text-[#7E6757] hover:text-[#231914] hover:bg-[#EFE6DC] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Order Summary */}
              <div className="p-4 rounded-xl bg-[#FAF4EC] border border-[#E5D8CA] flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#231914]">
                    {t.pricing.plans[checkoutPlan].name}
                  </p>
                  <p className="text-xs text-[#7E6757] mt-0.5">
                    {billing === 'yearly' ? t.pricing.yearly : t.pricing.monthly}
                    {userEmail ? ` · ${userEmail}` : ''}
                  </p>
                </div>
                <span
                  dir="ltr"
                  className="font-mono-num text-lg font-bold text-[#4A2E20]"
                >
                  {PRICE_TABLE[checkoutPlan][currency][billing]}
                </span>
              </div>

              <form onSubmit={handleConfirmCheckout} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4A382E] mb-2">
                    {t.pricing.paymentMethodLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {PAYMENT_METHODS.map((m) => {
                      const active = paymentMethod === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMethod(m.id)}
                          className={`flex items-center gap-2 px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer text-start ${
                            active
                              ? 'bg-[#4A2E20] text-[#FFFDF9] border-[#4A2E20]'
                              : 'bg-white text-[#3E2A20] border-[#DCCEC0] hover:bg-[#F5ECE2]'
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
                  <label className="block text-xs font-semibold text-[#4A382E] mb-1">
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
                  <label className="block text-xs font-semibold text-[#4A382E] mb-1">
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
                    className="flex-1 py-2.5 px-4 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] hover:bg-[#382217] rounded-lg transition-colors cursor-pointer"
                  >
                    {t.pricing.confirmPlanBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckoutPlan(null)}
                    className="py-2.5 px-4 text-xs font-medium text-[#523E32] bg-[#EFE6DC] hover:bg-[#E5D8CA] rounded-lg transition-colors cursor-pointer"
                  >
                    {t.pricing.cancelBtn}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
