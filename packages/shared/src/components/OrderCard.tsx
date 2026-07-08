/**
 * OrderCard — ONE component, THREE rendering modes.
 *
 * The `variant` prop is a discriminated union, so TypeScript knows exactly
 * which data object each mode receives (Order / TripStop / PendingAction).
 * A teammate can't accidentally pass driver data to the customer view.
 */
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import type { Order, TripStop, PendingAction } from '../types';
import { isBreached } from '../types';
import { formatPaise } from '../utils/money';
import { colors, spacing, radius } from '../theme';

type OrderCardProps =
  | { variant: 'customer'; order: Order; onPress?: () => void }
  | { variant: 'driver'; stop: TripStop; onPress?: () => void }
  | { variant: 'admin'; action: PendingAction; onPress?: () => void };

export function OrderCard(props: OrderCardProps) {
  const { onPress } = props;
  const highlighted = props.variant === 'driver' && props.stop.status === 'active';

  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, highlighted && styles.cardActive]}
      accessibilityRole={onPress ? 'button' : undefined}
    >
      {props.variant === 'customer' && <CustomerBody order={props.order} />}
      {props.variant === 'driver' && <DriverBody stop={props.stop} />}
      {props.variant === 'admin' && <AdminBody action={props.action} />}
    </Pressable>
  );
}

function CustomerBody({ order }: { order: Order }) {
  return (
    <View style={styles.row}>
      <View style={styles.iconBox}><Text style={styles.iconGlyph}>⛽</Text></View>
      <View style={styles.grow}>
        <Text style={styles.id}>{order.id}</Text>
        <Text style={styles.title} numberOfLines={1}>{order.sku.name}</Text>
        <Text style={[styles.status, { color: statusColor(order.status) }]}>
          {statusLabel(order.status)}
        </Text>
      </View>
      <View style={styles.trailing}>
        <Text style={styles.amount}>{formatPaise(order.amountPaise)}</Text>
        {order.eta ? <Text style={styles.faint}>{shortDate(order.eta)}</Text> : null}
      </View>
    </View>
  );
}

function DriverBody({ stop }: { stop: TripStop }) {
  const done = stop.status === 'done';
  return (
    <View style={styles.row}>
      <View style={[styles.seqBox, seqBoxStyle(stop.status)]}>
        <Text style={[styles.seqText, done && { color: colors.brandDark }]}>
          {done ? '✓' : stop.seq}
        </Text>
      </View>
      <View style={styles.grow}>
        <Text style={styles.idMono}>{stop.orderId}</Text>
        <Text style={styles.title} numberOfLines={1}>{stop.customerName} · {stop.sku}</Text>
        <Text style={styles.faint} numberOfLines={1}>
          {stop.address}{stop.distanceKm != null ? ` · ${stop.distanceKm} km` : ''}
        </Text>
      </View>
      {stop.status === 'active' ? (
        <View style={styles.openChip}><Text style={styles.openChipText}>Open</Text></View>
      ) : stop.etaMin != null ? (
        <View style={styles.etaBadge}><Text style={styles.etaText}>{stop.etaMin} min</Text></View>
      ) : null}
    </View>
  );
}

function AdminBody({ action }: { action: PendingAction }) {
  const breached = isBreached(action);
  const accent = categoryColor(action.category);
  return (
    <View style={[styles.row, styles.adminRow, { borderLeftColor: accent }]}>
      <View style={styles.grow}>
        <Text style={[styles.idMono, { color: accent }]}>{action.id}</Text>
        <Text style={styles.title} numberOfLines={2}>{action.summary}</Text>
        <Text style={[styles.faint, breached && styles.breach]}>
          {breached ? '⚠ ' : ''}{action.ageMinutes}m old
          {action.slaMinutes != null ? ` · SLA ${action.slaMinutes}m` : ''}
        </Text>
      </View>
      <View style={[styles.actionChip, { backgroundColor: accent }]}>
        <Text style={styles.actionChipText}>{actionLabel(action.action)}</Text>
      </View>
    </View>
  );
}

function statusLabel(s: Order['status']): string {
  const map: Record<Order['status'], string> = {
    placed: 'Placed', assigned: 'Assigned', out_for_delivery: 'Out for delivery',
    delivered: 'Delivered', cancelled: 'Cancelled', returned: 'Returned',
  };
  return map[s];
}
function statusColor(s: Order['status']): string {
  if (s === 'out_for_delivery' || s === 'placed' || s === 'assigned') return colors.active;
  if (s === 'cancelled' || s === 'returned') return colors.danger;
  return colors.neutral;
}
function seqBoxStyle(s: TripStop['status']) {
  if (s === 'done') return { backgroundColor: '#D1FAE5' };
  if (s === 'active') return { backgroundColor: colors.brand };
  return { backgroundColor: '#F1F5F9' };
}
function categoryColor(c: PendingAction['category']): string {
  const map: Partial<Record<PendingAction['category'], string>> = {
    cash: colors.active, mi_empty: colors.amber, unassigned: colors.violet,
    kyc: colors.danger, prior_delivery: colors.sky,
  };
  return map[c] ?? colors.brand;
}
function actionLabel(a: PendingAction['action']): string {
  return a.charAt(0).toUpperCase() + a.slice(1);
}
function shortDate(iso: string): string {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border },
  cardActive: { borderColor: colors.brand, borderWidth: 2 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  adminRow: { borderLeftWidth: 4, paddingLeft: spacing.md },
  grow: { flex: 1 },
  trailing: { alignItems: 'flex-end' },
  iconBox: { width: 44, height: 44, borderRadius: radius.md, backgroundColor: '#FFEDD5', alignItems: 'center', justifyContent: 'center' },
  iconGlyph: { fontSize: 20 },
  seqBox: { width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  seqText: { fontWeight: '700', color: '#FFFFFF' },
  id: { fontSize: 12, color: colors.textMuted },
  idMono: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  title: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 2 },
  status: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  amount: { fontSize: 14, fontWeight: '700', color: colors.text },
  faint: { fontSize: 12, color: colors.textFaint, marginTop: 2 },
  breach: { color: colors.danger, fontWeight: '700' },
  openChip: { backgroundColor: colors.brand, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 6, alignSelf: 'center' },
  openChipText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  etaBadge: { backgroundColor: '#F1F5F9', borderRadius: radius.md, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'center' },
  etaText: { color: colors.textMuted, fontWeight: '600', fontSize: 12 },
  actionChip: { borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 8, alignSelf: 'center' },
  actionChipText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
});