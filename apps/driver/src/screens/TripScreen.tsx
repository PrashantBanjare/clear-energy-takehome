import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  getTrips, OrderCard, LoadingState, ErrorState, EmptyState,
  colors, spacing, type ApiError,
} from '@clear-energy/shared';

const DRIVER_ID = 'd-101';

export function TripScreen() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['trips', DRIVER_ID],
    queryFn: ({ signal }) => getTrips(DRIVER_ID, signal),
  });

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState message={(error as ApiError)?.message} onRetry={() => refetch()} />;
  if (!data || data.length === 0) {
    return <EmptyState title="No stops today" hint="Your route will show here once a trip is assigned." />;
  }

  const stops = [...data].sort((a, b) => a.seq - b.seq);

  return (
    <View style={styles.container}>
      <FlatList
        data={stops}
        keyExtractor={(s) => String(s.seq) + s.orderId}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <OrderCard variant="driver" stop={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  list: { padding: spacing.lg },
});