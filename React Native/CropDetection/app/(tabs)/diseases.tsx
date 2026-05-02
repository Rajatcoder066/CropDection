/**
 * Diseases list screen — browse all 38 diseases with search functionality.
 */

import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import * as api from '@/services/api';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Crop emoji mapping for visual flair
const cropEmoji: Record<string, string> = {
  Apple: '🍎',
  Blueberry: '🫐',
  Cherry: '🍒',
  Corn: '🌽',
  Grape: '🍇',
  Orange: '🍊',
  Peach: '🍑',
  Pepper: '🫑',
  Potato: '🥔',
  Raspberry: '🫐',
  Soybean: '🌱',
  Squash: '🎃',
  Strawberry: '🍓',
  Tomato: '🍅',
};

function getCropEmoji(displayName: string): string {
  for (const [crop, emoji] of Object.entries(cropEmoji)) {
    if (displayName.toLowerCase().includes(crop.toLowerCase())) return emoji;
  }
  return '🌿';
}

function isHealthy(displayName: string): boolean {
  return displayName.toLowerCase().includes('healthy');
}

export default function DiseasesScreen() {
  const router = useRouter();
  const [diseases, setDiseases] = useState<api.DiseaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const fetchDiseases = async () => {
    setError(null);
    try {
      const data = await api.getDiseases();
      setDiseases(data);
    } catch (err: any) {
      console.error('Failed to fetch diseases:', err);
      setError(err.message || 'Failed to load diseases library.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDiseases();
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return diseases;
    const q = search.toLowerCase();
    return diseases.filter(
      (d) =>
        d.displayName.toLowerCase().includes(q) ||
        d.label.toLowerCase().includes(q) ||
        d.overview.toLowerCase().includes(q),
    );
  }, [diseases, search]);

  // Group by crop
  const grouped = useMemo(() => {
    const map: Record<string, api.DiseaseItem[]> = {};
    filtered.forEach((d) => {
      const crop = d.displayName.split(' - ')[0] || 'Other';
      if (!map[crop]) map[crop] = [];
      map[crop].push(d);
    });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  const renderItem = ({ item }: { item: api.DiseaseItem }) => {
    const emoji = getCropEmoji(item.displayName);
    const healthy = isHealthy(item.displayName);

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/disease/${encodeURIComponent(item.label)}` as any)}
        activeOpacity={0.7}>
        <View style={styles.cardLeft}>
          <Text style={styles.cardEmoji}>{emoji}</Text>
        </View>
        <View style={styles.cardCenter}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {item.displayName}
            </Text>
            {healthy && (
              <View style={styles.healthyBadge}>
                <Text style={styles.healthyBadgeText}>Healthy</Text>
              </View>
            )}
          </View>
          <Text style={styles.cardOverview} numberOfLines={2}>
            {item.overview}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={Colors.light.textTertiary} />
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading diseases...</Text>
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
          <TouchableOpacity style={styles.retryBtn} onPress={() => { setLoading(true); fetchDiseases(); }}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Disease Library</Text>
        <Text style={styles.headerSub}>{diseases.length} diseases & conditions</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchRow}>
        <Ionicons name="search" size={20} color={Colors.light.textTertiary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search diseases, crops..."
          placeholderTextColor={Colors.light.textTertiary}
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          clearButtonMode="while-editing"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={20} color={Colors.light.textTertiary} />
          </TouchableOpacity>
        )}
      </View>

      {filtered.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="search" size={48} color={Colors.light.textTertiary} />
          <Text style={styles.emptyTitle}>No results found</Text>
          <Text style={styles.emptyText}>Try a different search term</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.label}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchDiseases();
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
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surface,
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.md,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
    height: 48,
  },
  searchInput: {
    flex: 1,
    marginLeft: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.light.text,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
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
  cardLeft: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.light.inputBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  cardEmoji: {
    fontSize: 22,
  },
  cardCenter: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 2,
  },
  cardTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.light.text,
    flexShrink: 1,
  },
  healthyBadge: {
    backgroundColor: Colors.light.successBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  healthyBadgeText: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: '600',
  },
  cardOverview: {
    fontSize: FontSize.sm,
    color: Colors.light.textSecondary,
    lineHeight: 18,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.light.text,
    marginTop: Spacing.md,
  },
  emptyText: {
    fontSize: FontSize.sm,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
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
