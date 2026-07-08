/**
 * Domain types for the Clear Energy apps.
 * Single source of truth — derived by hand from openapi.yaml.
 * All three apps import from here, so adding a field flows everywhere.
 */

/* ---------- Customer: Order ---------- */
export type OrderStatus =
  | 'placed' | 'assigned' | 'out_for_delivery'
  | 'delivered' | 'cancelled' | 'returned';

export interface Sku { code: string; name: string; qty?: number; }

export interface Order {
  id: string;
  customerId?: string;
  customerName: string;
  address: string;
  amountPaise: number;
  sku: Sku;
  status: OrderStatus;
  placedAt: string;
  eta?: string | null;
}

/* ---------- Driver: TripStop ---------- */
export type TripStopStatus = 'pending' | 'active' | 'done' | 'skipped';

export interface TripStop {
  seq: number;
  orderId: string;
  driverId?: string;
  customerName: string;
  sku: string;
  address: string;
  distanceKm: number;
  status: TripStopStatus;
  etaMin?: number | null;
}

/* ---------- Admin: PendingAction ---------- */
export type PendingCategory =
  | 'mi_empty' | 'mi_full' | 'cash' | 'prior_delivery'
  | 'unassigned' | 'verification' | 'branch_assign' | 'kyc';

export type Priority = 'low' | 'med' | 'high' | 'breached';

export type ActionType =
  | 'approve' | 'route' | 'decide' | 'assign' | 'remind' | 'review';

export interface PendingAction {
  id: string;
  adminId?: string;
  category: PendingCategory;
  summary: string;
  priority: Priority;
  ageMinutes: number;
  slaMinutes?: number;
  action: ActionType;
}

/** True when an action has blown its SLA window. */
export function isBreached(a: PendingAction): boolean {
  if (a.priority === 'breached') return true;
  return a.slaMinutes != null && a.ageMinutes > a.slaMinutes;
}