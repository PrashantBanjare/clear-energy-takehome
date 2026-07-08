/**
 * Typed endpoint functions — one per screen.
 * Each returns fully-typed domain data and accepts an AbortSignal
 * so the caller (React Query) can cancel on unmount.
 */
import { apiRequest } from './client';
import type { Order, TripStop, PendingAction } from '../types';

/** Customer App — "Today's Orders". */
export function getOrders(customerId: string, signal?: AbortSignal): Promise<Order[]> {
  return apiRequest<Order[]>(`/orders?customerId=${encodeURIComponent(customerId)}`, { signal });
}

/** Driver App — "Today's Trip" (flat list of stops). */
export function getTrips(driverId: string, signal?: AbortSignal): Promise<TripStop[]> {
  return apiRequest<TripStop[]>(`/trips?driverId=${encodeURIComponent(driverId)}`, { signal });
}

/** Admin Mobile — "Pending Actions" inbox. */
export function getPendingActions(adminId: string, signal?: AbortSignal): Promise<PendingAction[]> {
  return apiRequest<PendingAction[]>(`/pending-actions?adminId=${encodeURIComponent(adminId)}`, { signal });
}