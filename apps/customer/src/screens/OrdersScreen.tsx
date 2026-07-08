import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  getOrders, OrderCard, LoadingState, ErrorState, EmptyState,
  colors, spacing, type ApiError,
} from '@clear-energy/shared';

// Auth is out of scope — the customer id is hardcoded per the brief.
const CUSTOMER_ID = 'c-001';

export function OrdersScreen() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['orders', CUSTOMER_ID],
    queryFn: ({ signal }) => getOrders(CUSTOMER_ID, signal),
  });

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState message={(error as ApiError)?.message} onRetry={() => refetch()} />;
  if (!data || data.length === 0) {
    return <EmptyState title="No orders yet" hint="Your orders will appear here once you place one." />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        keyExtractor={(o) => o.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <OrderCard variant="customer" order={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  list: { padding: spacing.lg },
});