import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  getPendingActions, OrderCard, LoadingState, ErrorState, EmptyState,
  isBreached, colors, spacing, type ApiError, type PendingAction,
} from '@clear-energy/shared';

const ADMIN_ID = 'a-201';

// Sort by SLA-breach risk: breached first, then most overdue relative to SLA.
function byBreachRisk(a: PendingAction, b: PendingAction): number {
  const ab = isBreached(a) ? 1 : 0;
  const bb = isBreached(b) ? 1 : 0;
  if (ab !== bb) return bb - ab;
  const aRatio = a.slaMinutes ? a.ageMinutes / a.slaMinutes : 0;
  const bRatio = b.slaMinutes ? b.ageMinutes / b.slaMinutes : 0;
  return bRatio - aRatio;
}

export function PendingScreen() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['pending-actions', ADMIN_ID],
    queryFn: ({ signal }) => getPendingActions(ADMIN_ID, signal),
  });

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState message={(error as ApiError)?.message} onRetry={() => refetch()} />;
  if (!data || data.length === 0) {
    return <EmptyState title="All clear" hint="No actions pending. Nice work." />;
  }

  const actions = [...data].sort(byBreachRisk);

  return (
    <View style={styles.container}>
      <FlatList
        data={actions}
        keyExtractor={(a) => a.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <OrderCard variant="admin" action={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  list: { padding: spacing.lg },
});