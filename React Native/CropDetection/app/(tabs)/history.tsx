/**
 * History screen — shows the user's past prediction scans.
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as api from '@/services/api';
import { Colors, Spacing, Radius, FontSize, CONFIDENCE_THRESHOLD } from '@/constants/theme';

export default function HistoryScreen() {
  const router = useRouter();
  const [predictions, setPredictions] = useState<api.PredictionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    setError(null);
    try {
      const data = await api.getMyPredictions();
      setPredictions(data);
    } catch (err: any) {
      console.error('Failed to fetch predictions:', err);
      setError(err.message || 'Failed to load history.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderItem = ({ item }: { item: api.PredictionResponse }) => {
    const confPercent = Math.round(item.confidence * 100);
    const isLow = item.confidence < CONFIDENCE_THRESHOLD;
    const confColor = item.confidence >= 0.8
      ? Colors.primaryLight
      : item.confidence >= CONFIDENCE_THRESHOLD
      ? Colors.accent
      : Colors.danger;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/prediction/${item.id}` as any)}
        activeOpacity={0.7}>
        {/* Thumbnail */}
        <View style={styles.thumbWrap}>
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.thumb}
            defaultSource={require('@/assets/images/icon.png')}
          />
          {isLow && (
            <View style={styles.lowBadge}>
              <Ionicons name="warning" size={12} color="#fff" />
            </View>
          )}
        </View>

        {/* Info */}
        <View style={styles.cardInfo}>
          <Text style={styles.cardDisease} numberOfLines={1}>
            {item.disease?.displayName || item.predictedLabel.replace(/_/g, ' ')}
          </Text>
          <Text style={styles.cardDate}>{formatDate(item.createdAt)}</Text>
          <View style={styles.confRow}>
            <View style={styles.confTrack}>
              <View
                style={[styles.confFill, { width: `${confPercent}%`, backgroundColor: confColor }]}
              />
            </View>
            <Text style={[styles.confText, { color: confColor }]}>{confPercent}%</Text>
          </View>
        </View>

        <Ionicons name="chevron-forward" size={18} color={Colors.light.textTertiary} />
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading history...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <Ionicons name="cloud-offline-outline" size={64} color={Colors.light.textTertiary} />
          <Text style={styles.errorTitle}>Connection Error</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => { setLoading(true); fetchHistory(); }}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Scan History</Text>
        <Text style={styles.headerSub}>{predictions.length} scans performed</Text>
      </View>

      {predictions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconWrap}>
            <Ionicons name="scan-outline" size={48} color={Colors.light.textTertiary} />
          </View>
          <Text style={styles.emptyTitle}>No scans yet</Text>
          <Text style={styles.emptyText}>
            Go to the Scan tab to analyze your first leaf image
          </Text>
          <TouchableOpacity
            style={styles.scanBtn}
            onPress={() => router.push('/(tabs)')}
            activeOpacity={0.8}>
            <Ionicons name="camera" size={20} color="#fff" />
            <Text style={styles.scanBtnText}>Start Scanning</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={predictions}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchHistory();
              }}
              tintColor={Colors.primary}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.light.textSecondary,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  headerTitle: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    color: Colors.light.text,
  },
  headerSub: {
    fontSize: FontSize.sm,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: 100,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
    shadowColor: Colors.light.cardShadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  thumbWrap: {
    position: 'relative',
    marginRight: Spacing.md,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: Radius.sm,
    backgroundColor: Colors.light.inputBg,
  },
  lowBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: Colors.accent,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardInfo: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  cardDisease: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 2,
  },
  cardDate: {
    fontSize: FontSize.xs,
    color: Colors.light.textTertiary,
    marginBottom: Spacing.xs,
  },
  confRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  confTrack: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.light.inputBg,
    borderRadius: 2,
    overflow: 'hidden',
  },
  confFill: {
    height: '100%',
    borderRadius: 2,
  },
  confText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    width: 36,
    textAlign: 'right',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.light.inputBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: Spacing.xs,
  },
  emptyText: {
    fontSize: FontSize.md,
    color: Colors.light.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: 22,
  },
  scanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    gap: Spacing.sm,
  },
  scanBtnText: {
    color: '#fff',
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  errorTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.light.text,
    marginTop: Spacing.lg,
  },
  errorText: {
    fontSize: FontSize.md,
    color: Colors.light.textSecondary,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  retryBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
  },
  retryBtnText: {
    color: '#fff',
    fontSize: FontSize.md,
    fontWeight: '700',
  },
});
