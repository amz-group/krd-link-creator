import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Edit3,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  Loader2,
  MessageCircle,
  RotateCcw,
  Save,
  ShieldCheck,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  approvePaymentOrder,
  PaymentConfig,
  PaymentOrderRecord,
  PaymentOrderStatus,
  PlanTierId,
  rejectPaymentOrder,
  revokeOrderAndDowngrade,
  savePaymentConfig,
  setUserPlanDirectly,
} from '../services/paymentService';

interface AdminOrdersViewProps {
  orders: PaymentOrderRecord[];
  adminUserId: string;
  adminEmail: string;
  activePlan: PlanTierId;
  paymentConfig: PaymentConfig;
  dir: 'ltr' | 'rtl';
  t: Translations;
  onToast: (msg: string) => void;
}

type FilterTab = 'all' | 'pending' | 'approved' | 'rejected';

const METHOD_LABELS: Record<PaymentOrderRecord['method'], string> = {
  fib: 'FIB (First Iraqi Bank)',
  fastpay: 'FastPay',
  zaincash: 'ZainCash',
};

export const AdminOrdersView: React.FC<AdminOrdersViewProps> = ({
  orders,
  adminUserId,
  adminEmail,
  activePlan,
  paymentConfig,
  dir,
  t,
  onToast,
}) => {
  const [filter, setFilter] = useState<FilterTab>('pending');
  const [notesByOrder, setNotesByOrder] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [zoomReceipt, setZoomReceipt] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Live editable receiving accounts state
  const [editingAccounts, setEditingAccounts] = useState(false);
  const [savingAccounts, setSavingAccounts] = useState(false);
  const [draftConfig, setDraftConfig] = useState<PaymentConfig>(paymentConfig);

  // Admin self-plan switcher busy state
  const [switchingPlan, setSwitchingPlan] = useState<PlanTierId | null>(null);

  useEffect(() => {
    if (!editingAccounts) {
      setDraftConfig(paymentConfig);
    }
  }, [paymentConfig, editingAccounts]);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    orders.forEach((o) => {
      if (o.status === 'pending') pending += 1;
      else if (o.status === 'approved') approved += 1;
      else rejected += 1;
    });
    return { all: orders.length, pending, approved, rejected };
  }, [orders]);

  const visibleOrders = useMemo(() => {
    if (filter === 'all') return orders;
    if (filter === 'rejected') {
      return orders.filter(
        (o) => o.status === 'rejected' || o.status === 'cancelled'
      );
    }
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  const handleCopy = (val: string) => {
    try {
      void navigator.clipboard.writeText(val);
      setCopiedId(val);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  const handleApprove = async (order: PaymentOrderRecord) => {
    setBusyId(order.id);
    try {
      const note = notesByOrder[order.id] ?? order.adminNote ?? '';
      await approvePaymentOrder(order, adminEmail, note);
      onToast(t.adminOrders.approvedToast(order.id, order.planName));
    } catch {
      onToast(t.adminOrders.actionError);
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (order: PaymentOrderRecord) => {
    setBusyId(order.id);
    try {
      const note = notesByOrder[order.id] ?? order.adminNote ?? '';
      await rejectPaymentOrder(order.id, note);
      onToast(t.adminOrders.rejectedToast(order.id));
    } catch {
      onToast(t.adminOrders.actionError);
    } finally {
      setBusyId(null);
    }
  };

  const handleRevoke = async (order: PaymentOrderRecord) => {
    setBusyId(order.id);
    try {
      const note = notesByOrder[order.id] ?? order.adminNote ?? '';
      await revokeOrderAndDowngrade(order, adminEmail, note);
      onToast(t.adminOrders.revokedToast(order.id));
    } catch {
      onToast(t.adminOrders.actionError);
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveAccounts = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAccounts(true);
    try {
      await savePaymentConfig(draftConfig);
      setEditingAccounts(false);
      onToast(t.adminOrders.accountsSavedToast);
    } catch {
      onToast(t.adminOrders.actionError);
    } finally {
      setSavingAccounts(false);
    }
  };

  const handleSwitchAdminPlan = async (planId: PlanTierId) => {
    if (!adminUserId || planId === activePlan) return;
    setSwitchingPlan(planId);
    try {
      await setUserPlanDirectly(adminUserId, planId, 'monthly', adminEmail);
      onToast(
        t.adminOrders.adminSwitchedPlanToast(t.pricing.plans[planId].name)
      );
    } catch {
      onToast(t.adminOrders.actionError);
    } finally {
      setSwitchingPlan(null);
    }
  };

  const statusBadge = (status: PaymentOrderStatus) => {
    if (status === 'approved') {
      return {
        label: t.adminOrders.statusApproved,
        cls: 'bg-[#E9F5EE] text-[#1D5E3A] border-[#BBE0CA]',
      };
    }
    if (status === 'rejected') {
      return {
        label: t.adminOrders.statusRejected,
        cls: 'bg-red-50 text-[#991B1B] border-red-200',
      };
    }
    if (status === 'cancelled') {
      return {
        label: t.adminOrders.statusCancelled,
        cls: 'bg-[#EEF3FA] text-[#475569] border-[#CBD5E1]',
      };
    }
    return {
      label: t.adminOrders.statusPending,
      cls: 'bg-[#FEF9C3] text-[#925E0A] border-[#FACC15]',
    };
  };

  const formatWhatsAppHref = (order: PaymentOrderRecord): string => {
    const digits = order.phone.replace(/[^0-9]/g, '');
    if (!digits) return '#';
    const msg =
      order.status === 'approved'
        ? `Central Link (cLink): Your ${order.planName} plan (Order ${order.id}) is now active!`
        : `Central Link (cLink): Regarding your ${order.planName} payment order (${order.id}).`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
  };

  const darkInput =
    'w-full px-3 py-2 text-xs bg-[#111D3F] border border-[#2A458F] rounded-lg text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#EAB308] transition-colors';

  return (
    <div className="space-y-7 text-[#0B132B]">
      {/* Admin Header */}
      <div className="pb-6 border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B47B12]">
            <ShieldCheck className="w-4 h-4" />
            <span>{t.adminOrders.kicker}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B132B] mt-1 tracking-tight">
            {t.adminOrders.title}
          </h1>
          <p className="text-sm text-[#475569] mt-1.5 leading-relaxed max-w-2xl">
            {t.adminOrders.subtitle}
          </p>
        </div>

        {/* Admin Identity Chip */}
        <div className="px-4 py-2.5 rounded-xl bg-[#0A1128] text-white border border-[#1B2B5C] flex items-center gap-2.5 shrink-0">
          <Wallet className="w-4 h-4 text-[#EAB308]" />
          <div className="text-xs">
            <span className="text-[#94A3B8] block text-[10px]">
              {t.adminOrders.adminAccountLabel}
            </span>
            <span dir="ltr" className="font-mono-num font-semibold">
              {adminEmail}
            </span>
          </div>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#B47B12]">
            <span>{t.adminOrders.kpiPending}</span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="font-mono-num text-3xl font-bold text-[#0B132B] mt-2">
            {counts.pending}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#1D5E3A]">
            <span>{t.adminOrders.kpiApproved}</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <p className="font-mono-num text-3xl font-bold text-[#0B132B] mt-2">
            {counts.approved}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>{t.adminOrders.kpiTotal}</span>
            <Inbox className="w-4 h-4 text-[#B47B12]" />
          </div>
          <p className="font-mono-num text-3xl font-bold text-[#0B132B] mt-2">
            {counts.all}
          </p>
        </div>
      </div>

      {/* Live Editable Receiving Accounts Panel */}
      <div className="p-5 rounded-2xl bg-[#0A1128] text-white border border-[#1B2B5C] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#EAB308]">
              {t.adminOrders.receivingAccountsTitle}
            </p>
            <p className="text-xs text-[#CBD5E1] leading-relaxed">
              {t.adminOrders.receivingAccountsDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditingAccounts((v) => !v)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0A1128] bg-[#EAB308] hover:bg-[#FACC15] rounded-xl transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            {editingAccounts ? (
              <X className="w-3.5 h-3.5" />
            ) : (
              <Edit3 className="w-3.5 h-3.5" />
            )}
            <span>
              {editingAccounts ? t.pricing.cancelBtn : t.adminOrders.editAccountsBtn}
            </span>
          </button>
        </div>

        {!editingAccounts ? (
          <div
            dir="ltr"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono-num"
          >
            <div className="bg-[#111D3F] border border-[#2A458F] rounded-xl px-3.5 py-2.5">
              <span className="text-[10px] text-[#94A3B8] block font-sans">
                FIB · {paymentConfig.fibName}
              </span>
              <span className="text-[#F8FAFC] font-semibold">
                {paymentConfig.fibNumber}
              </span>
            </div>
            <div className="bg-[#111D3F] border border-[#2A458F] rounded-xl px-3.5 py-2.5">
              <span className="text-[10px] text-[#94A3B8] block font-sans">
                FastPay · {paymentConfig.fastpayName}
              </span>
              <span className="text-[#F8FAFC] font-semibold">
                {paymentConfig.fastpayNumber}
              </span>
            </div>
            <div className="bg-[#111D3F] border border-[#2A458F] rounded-xl px-3.5 py-2.5">
              <span className="text-[10px] text-[#94A3B8] block font-sans">
                ZainCash · {paymentConfig.zaincashName}
              </span>
              <span className="text-[#F8FAFC] font-semibold">
                {paymentConfig.zaincashNumber}
              </span>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => void handleSaveAccounts(e)}
            className="pt-3 border-t border-[#1E3269] space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#EAB308] mb-1">
                  {t.adminOrders.fibNumberLabel}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={draftConfig.fibNumber}
                  onChange={(e) =>
                    setDraftConfig((c) => ({ ...c, fibNumber: e.target.value }))
                  }
                  className={`${darkInput} font-mono-num text-left`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#EAB308] mb-1">
                  {t.adminOrders.fibNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={draftConfig.fibName}
                  onChange={(e) =>
                    setDraftConfig((c) => ({ ...c, fibName: e.target.value }))
                  }
                  className={darkInput}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#EAB308] mb-1">
                  {t.adminOrders.fastpayNumberLabel}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={draftConfig.fastpayNumber}
                  onChange={(e) =>
                    setDraftConfig((c) => ({
                      ...c,
                      fastpayNumber: e.target.value,
                    }))
                  }
                  className={`${darkInput} font-mono-num text-left`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#EAB308] mb-1">
                  {t.adminOrders.fastpayNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={draftConfig.fastpayName}
                  onChange={(e) =>
                    setDraftConfig((c) => ({
                      ...c,
                      fastpayName: e.target.value,
                    }))
                  }
                  className={darkInput}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#EAB308] mb-1">
                  {t.adminOrders.zaincashNumberLabel}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={draftConfig.zaincashNumber}
                  onChange={(e) =>
                    setDraftConfig((c) => ({
                      ...c,
                      zaincashNumber: e.target.value,
                    }))
                  }
                  className={`${darkInput} font-mono-num text-left`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#EAB308] mb-1">
                  {t.adminOrders.zaincashNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={draftConfig.zaincashName}
                  onChange={(e) =>
                    setDraftConfig((c) => ({
                      ...c,
                      zaincashName: e.target.value,
                    }))
                  }
                  className={darkInput}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#EAB308] mb-1">
                  {t.adminOrders.supportWhatsappLabel}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={draftConfig.supportWhatsapp}
                  onChange={(e) =>
                    setDraftConfig((c) => ({
                      ...c,
                      supportWhatsapp: e.target.value,
                    }))
                  }
                  className={`${darkInput} font-mono-num text-left`}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingAccounts}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#0A1128] bg-[#EAB308] hover:bg-[#FACC15] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {savingAccounts ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>{t.adminOrders.saveAccountsBtn}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Admin Live Plan Tester Switcher */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B132B]">
            <Crown className="w-4 h-4 text-[#B47B12]" />
            <span>{t.adminOrders.adminPlanSwitcherTitle}</span>
          </div>
          <p className="text-xs text-[#475569]">
            {t.adminOrders.adminPlanSwitcherDesc}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#F4F7FB] rounded-xl border border-[#E2E8F0] shrink-0">
          {(['starter', 'pro', 'agency'] as PlanTierId[]).map((pid) => {
            const isActive = activePlan === pid;
            const isBusy = switchingPlan === pid;
            return (
              <button
                key={pid}
                type="button"
                disabled={isActive || switchingPlan !== null}
                onClick={() => void handleSwitchAdminPlan(pid)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:cursor-default whitespace-nowrap inline-flex items-center gap-1 ${
                  isActive
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#475569] hover:bg-white'
                }`}
              >
                {isBusy && <Loader2 className="w-3 h-3 animate-spin" />}
                <span>{t.pricing.plans[pid].name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'pending', label: `${t.adminOrders.filterPending} (${counts.pending})` },
            { id: 'approved', label: `${t.adminOrders.filterApproved} (${counts.approved})` },
            { id: 'rejected', label: `${t.adminOrders.filterRejected} (${counts.rejected})` },
            { id: 'all', label: `${t.adminOrders.filterAll} (${counts.all})` },
          ] as Array<{ id: FilterTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
              filter === tab.id
                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#EEF3FA]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {visibleOrders.length === 0 ? (
        <div className="py-14 px-6 text-center rounded-2xl bg-white border border-dashed border-[#CBD5E1]">
          <Inbox className="w-8 h-8 text-[#64748B] mx-auto mb-3" />
          <p className="text-sm font-semibold text-[#0B132B]">
            {t.adminOrders.emptyTitle}
          </p>
          <p className="text-xs text-[#475569] mt-1 max-w-md mx-auto">
            {t.adminOrders.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {visibleOrders.map((order) => {
              const badge = statusBadge(order.status);
              const isBusy = busyId === order.id;
              const noteVal =
                notesByOrder[order.id] !== undefined
                  ? notesByOrder[order.id]
                  : order.adminNote || '';

              return (
                <motion.article
                  key={order.id}
                  layout="position"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-6 shadow-[0_2px_12px_rgba(10,17,40,0.03)] space-y-4"
                >
                  {/* Top Row: Order Code, Plan, Price & Status */}
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E6ECF5]">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleCopy(order.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono-num font-bold bg-[#0B132B] text-[#F8FAFC] rounded-lg cursor-pointer hover:bg-[#1B3069]"
                        >
                          <span dir="ltr">{order.id}</span>
                          {copiedId === order.id ? (
                            <Check className="w-3 h-3 text-[#EAB308]" />
                          ) : (
                            <Copy className="w-3 h-3 text-[#EAB308]" />
                          )}
                        </button>
                        <span
                          className={`px-2.5 py-0.5 text-[11px] font-semibold rounded-md border ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span className="text-xs font-semibold text-[#B47B12]">
                          {METHOD_LABELS[order.method]}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#0B132B] tracking-tight">
                        {order.planName}{' '}
                        <span className="text-xs font-medium text-[#64748B]">
                          ({order.billing === 'yearly' ? t.pricing.yearly : t.pricing.monthly})
                        </span>
                      </h3>
                    </div>

                    <div className="text-end">
                      <span
                        dir="ltr"
                        className="font-mono-num text-lg font-bold text-[#0B132B] block"
                      >
                        {order.amount}
                      </span>
                      <span
                        dir="ltr"
                        className="text-[11px] font-mono-num text-[#64748B]"
                      >
                        {new Date(order.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Customer & Transfer Proof Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="p-3.5 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] space-y-1.5">
                      <p className="text-[11px] font-semibold text-[#B47B12]">
                        {t.adminOrders.customerCol}
                      </p>
                      <p dir="ltr" className="font-latin font-semibold text-[#0B132B] truncate">
                        {order.userEmail}
                      </p>
                      {order.userHandle && (
                        <p dir="ltr" className="font-mono-num text-[#475569]">
                          @{order.userHandle}
                        </p>
                      )}
                      <div className="pt-1 flex items-center gap-2 flex-wrap">
                        <span dir="ltr" className="font-mono-num font-semibold text-[#0B132B]">
                          {order.phone}
                        </span>
                        <a
                          href={formatWhatsAppHref(order)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-[#1D5E3A] bg-[#E9F5EE] hover:bg-[#D5ECDF] rounded-md"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] space-y-1.5">
                      <p className="text-[11px] font-semibold text-[#B47B12]">
                        {t.adminOrders.proofCol}
                      </p>
                      <div>
                        <span className="text-[#64748B] block text-[11px]">
                          {t.pricing.transactionRefLabel}:
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono-num font-bold text-[#0B132B] break-all"
                        >
                          {order.transactionRef || '—'}
                        </span>
                      </div>
                      {order.note && (
                        <div className="pt-1">
                          <span className="text-[#64748B] block text-[11px]">
                            {t.pricing.noteLabel}:
                          </span>
                          <span className="text-[#1E293B]">{order.note}</span>
                        </div>
                      )}
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] flex flex-col justify-between gap-2">
                      <p className="text-[11px] font-semibold text-[#B47B12]">
                        {t.adminOrders.receiptCol}
                      </p>
                      {order.receiptUrl ? (
                        <button
                          type="button"
                          onClick={() => setZoomReceipt(order.receiptUrl || null)}
                          className="group relative rounded-lg overflow-hidden border border-[#CBD5E1] h-24 w-full cursor-pointer"
                        >
                          <img
                            src={order.receiptUrl}
                            alt={`Receipt ${order.id}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <span className="absolute inset-0 bg-[#060B1A]/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 text-white text-xs font-semibold">
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>{t.adminOrders.viewReceiptBtn}</span>
                          </span>
                        </button>
                      ) : (
                        <div className="h-24 rounded-lg border border-dashed border-[#CBD5E1] flex flex-col items-center justify-center text-[#64748B] gap-1">
                          <ImageIcon className="w-4 h-4" />
                          <span className="text-[11px]">
                            {t.adminOrders.noReceiptUploaded}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Admin Decision & Note Footer */}
                  <div className="pt-3 border-t border-[#E6ECF5] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <input
                      type="text"
                      value={noteVal}
                      onChange={(e) =>
                        setNotesByOrder((prev) => ({
                          ...prev,
                          [order.id]: e.target.value,
                        }))
                      }
                      placeholder={t.adminOrders.adminNotePlaceholder}
                      className="flex-1 px-3.5 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg text-[#0B132B] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB]"
                    />

                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      <button
                        type="button"
                        disabled={isBusy || order.status === 'approved'}
                        onClick={() => void handleApprove(order)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FFFFFF] bg-[#245C3E] hover:bg-[#1B4930] disabled:opacity-45 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t.adminOrders.approveBtn}</span>
                      </button>

                      {order.status === 'approved' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleRevoke(order)}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#991B1B] bg-red-50 hover:bg-red-100 border border-red-200 disabled:opacity-45 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{t.adminOrders.revokeBtn}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy || order.status === 'rejected'}
                          onClick={() => void handleReject(order)}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#991B1B] bg-red-50 hover:bg-red-100 border border-red-200 disabled:opacity-45 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{t.adminOrders.rejectBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Fullscreen Receipt Lightbox Modal */}
      <AnimatePresence>
        {zoomReceipt && (
          <div
            dir={dir}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setZoomReceipt(null)}
              className="fixed inset-0 bg-[#060B1A]/80 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 max-w-2xl w-full bg-[#FFFFFF] rounded-2xl border border-[#DCE4F0] p-3 shadow-2xl"
            >
              <div className="flex items-center justify-between px-2 pb-2">
                <span className="text-xs font-bold text-[#0B132B]">
                  {t.adminOrders.receiptCol}
                </span>
                <button
                  type="button"
                  onClick={() => setZoomReceipt(null)}
                  className="p-1.5 rounded-lg text-[#475569] hover:text-[#0B132B] hover:bg-[#E8EFFA] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <img
                src={zoomReceipt}
                alt="Payment receipt"
                className="w-full max-h-[75vh] object-contain rounded-xl bg-[#0A1128]"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
