import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { User as FirebaseUser } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';

export type PaidPlanTierId = 'pro' | 'agency';
export type PlanTierId = 'starter' | PaidPlanTierId;
export type BillingCycle = 'monthly' | 'yearly';
export type CurrencyCode = 'IQD' | 'USD';
export type WalletMethodId = 'fib' | 'fastpay' | 'zaincash';
export type PaymentOrderStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface PaymentOrderRecord {
  id: string;
  userId: string;
  userEmail: string;
  userHandle: string;
  planId: PaidPlanTierId;
  planName: string;
  billing: BillingCycle;
  currency: CurrencyCode;
  amount: string;
  method: WalletMethodId;
  phone: string;
  note: string;
  transactionRef: string;
  receiptUrl?: string;
  status: PaymentOrderStatus;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserSubscriptionRecord {
  userId: string;
  planId: PlanTierId;
  billing: BillingCycle;
  orderId: string;
  activatedBy: string;
  updatedAt: string;
}

export const ADMIN_EMAIL = 'muhammadbarzan889@gmail.com';

export function isAdminUser(user: FirebaseUser | null): boolean {
  if (!user || !user.email) return false;
  return user.emailVerified && user.email.toLowerCase() === ADMIN_EMAIL;
}

function toIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function mapDocToOrder(id: string, data: Record<string, unknown>): PaymentOrderRecord {
  return {
    id,
    userId: String(data.userId || ''),
    userEmail: String(data.userEmail || ''),
    userHandle: String(data.userHandle || ''),
    planId: data.planId === 'agency' ? 'agency' : 'pro',
    planName: String(data.planName || ''),
    billing: data.billing === 'yearly' ? 'yearly' : 'monthly',
    currency: data.currency === 'USD' ? 'USD' : 'IQD',
    amount: String(data.amount || ''),
    method:
      data.method === 'fastpay' || data.method === 'zaincash'
        ? data.method
        : 'fib',
    phone: String(data.phone || ''),
    note: String(data.note || ''),
    transactionRef: String(data.transactionRef || ''),
    receiptUrl: typeof data.receiptUrl === 'string' && data.receiptUrl ? data.receiptUrl : undefined,
    status:
      data.status === 'approved' ||
      data.status === 'rejected' ||
      data.status === 'cancelled'
        ? data.status
        : 'pending',
    adminNote: typeof data.adminNote === 'string' ? data.adminNote : '',
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

export interface SubmitPaymentOrderInput {
  orderId: string;
  userId: string;
  userEmail: string;
  userHandle: string;
  planId: PaidPlanTierId;
  planName: string;
  billing: BillingCycle;
  currency: CurrencyCode;
  amount: string;
  method: WalletMethodId;
  phone: string;
  note: string;
  transactionRef: string;
  receiptUrl?: string;
}

export async function submitPaymentOrder(
  input: SubmitPaymentOrderInput
): Promise<void> {
  const safeId = input.orderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const path = `payment_orders/${safeId}`;
  try {
    const payload: Record<string, unknown> = {
      id: safeId,
      userId: input.userId.slice(0, 128),
      userEmail: input.userEmail.slice(0, 254),
      userHandle: input.userHandle.slice(0, 64),
      planId: input.planId,
      planName: input.planName.slice(0, 80),
      billing: input.billing,
      currency: input.currency,
      amount: input.amount.slice(0, 40),
      method: input.method,
      phone: input.phone.trim().slice(0, 40),
      note: input.note.trim().slice(0, 200),
      transactionRef: input.transactionRef.trim().slice(0, 120),
      status: 'pending',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (input.receiptUrl && input.receiptUrl.length <= 160000) {
      payload.receiptUrl = input.receiptUrl;
    }

    await setDoc(doc(db, 'payment_orders', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function cancelUserPaymentOrder(orderId: string): Promise<void> {
  const path = `payment_orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'payment_orders', orderId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function approvePaymentOrder(
  order: PaymentOrderRecord,
  adminEmail: string,
  adminNote: string
): Promise<void> {
  const path = `payment_orders/${order.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'payment_orders', order.id), {
      status: 'approved',
      adminNote: adminNote.trim().slice(0, 260),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'subscriptions', order.userId), {
      userId: order.userId.slice(0, 128),
      planId: order.planId,
      billing: order.billing,
      orderId: order.id.slice(0, 64),
      activatedBy: adminEmail.slice(0, 254),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function rejectPaymentOrder(
  orderId: string,
  adminNote: string
): Promise<void> {
  const path = `payment_orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'payment_orders', orderId), {
      status: 'rejected',
      adminNote: adminNote.trim().slice(0, 260),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeUserPaymentOrders(
  userId: string,
  onData: (orders: PaymentOrderRecord[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const q = query(
    collection(db, 'payment_orders'),
    where('userId', '==', userId)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (error) => {
      console.error('subscribeUserPaymentOrders failed:', error);
      onError?.(error);
    }
  );
}

export function subscribeAllPaymentOrders(
  onData: (orders: PaymentOrderRecord[]) => void,
  onError?: (err: unknown) => void
): () => void {
  return onSnapshot(
    collection(db, 'payment_orders'),
    (snap) => {
      const items = snap.docs
        .map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (error) => {
      console.error('subscribeAllPaymentOrders failed:', error);
      onError?.(error);
    }
  );
}

export function subscribeUserSubscription(
  userId: string,
  onData: (sub: UserSubscriptionRecord | null) => void,
  onError?: (err: unknown) => void
): () => void {
  return onSnapshot(
    doc(db, 'subscriptions', userId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data() as Record<string, unknown>;
      onData({
        userId: String(d.userId || userId),
        planId:
          d.planId === 'pro' || d.planId === 'agency' ? d.planId : 'starter',
        billing: d.billing === 'yearly' ? 'yearly' : 'monthly',
        orderId: String(d.orderId || ''),
        activatedBy: String(d.activatedBy || ''),
        updatedAt: toIso(d.updatedAt),
      });
    },
    (error) => {
      console.error('subscribeUserSubscription failed:', error);
      onError?.(error);
    }
  );
}
