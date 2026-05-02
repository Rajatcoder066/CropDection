/**
 * Disease detail screen — shows full info about a specific disease.
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as api from '@/services/api';
import { Colors, Spacing, Radius, FontSize } from '@/constants/theme';

// Crop emoji mapping
const cropEmoji: Record<string, string> = {
  Apple: '🍎', Blueberry: '🫐', Cherry: '🍒', Corn: '🌽',
  Grape: '🍇', Orange: '🍊', Peach: '🍑', Pepper: '🫑',
  Potato: '🥔', Raspberry: '🫐', Soybean: '🌱', Squash: '🎃',
  Strawberry: '🍓', Tomato: '🍅',
};

function getCropEmoji(name: string): string {
  for (const [crop, emoji] of Object.entries(cropEmoji)) {
    if (name.toLowerCase().includes(crop.toLowerCase())) return emoji;
  }
  return '🌿';
}

export default function DiseaseDetailScreen() {
  const { label } = useLocalSearchParams<{ label: string }>();
  const [disease, setDisease] = useState<api.DiseaseItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (label) {
      api
        .getDisease(label)
        .then(setDisease)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [label]);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!disease) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle" size={48} color={Colors.light.textTertiary} />
        <Text style={styles.errorText}>Disease not found</Text>
      </View>
    );
  }

  const isHealthy = disease.displayName.toLowerCase().includes('healthy');
  const emoji = getCropEmoji(disease.displayName);
  const [cropName, diseaseName] = disease.displayName.split(' - ');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Hero */}
      <View style={[styles.heroCard, isHealthy ? styles.heroHealthy : styles.heroDiseased]}>
        <Text style={styles.heroEmoji}>{emoji}</Text>
        <Text style={styles.heroCrop}>{cropName}</Text>
        <Text style={styles.heroDisease}>{diseaseName}</Text>
        {isHealthy && (
          <View style={styles.healthyBadge}>
            <Ionicons name="checkmark-circle" size={16} color="#fff" />
            <Text style={styles.healthyBadgeText}>Healthy</Text>
          </View>
        )}
      </View>

      {/* Overview Card */}
      <InfoCard
        icon="information-circle"
        title="Overview"
        text={disease.overview}
        color={Colors.info}
      />

      {/* Solution Card */}
      <InfoCard
        icon="medkit"
        title="Solution & Treatment"
        text={disease.solution}
        color={Colors.primary}
      />

      {/* Label Card */}
      <View style={styles.labelCard}>
        <Text style={styles.labelTitle}>Model Label</Text>
        <Text style={styles.labelValue}>{disease.label}</Text>
      </View>
    </ScrollView>
  );
}

function InfoCard({
  icon,
  title,
  text,
  color,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  text: string;
  color: string;
}) {
  return (
    <View style={styles.infoCard}>
      <View style={styles.infoHeader}>
        <View style={[styles.infoIconWrap, { backgroundColor: color + '18' }]}>
          <Ionicons name={icon} size={22} color={color} />
        </View>
        <Text style={styles.infoTitle}>{title}</Text>
      </View>
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
  },
  errorText: {
    marginTop: Spacing.md,
    fontSize: FontSize.lg,
    color: Colors.light.textSecondary,
  },

  /* Hero */
  heroCard: {
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  heroHealthy: {
    backgroundColor: Colors.primary,
  },
  heroDiseased: {
    backgroundColor: Colors.accent,
  },
  heroEmoji: {
    fontSize: 56,
    marginBottom: Spacing.sm,
  },
  heroCrop: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
  },
  heroDisease: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
  },
  healthyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    marginTop: Spacing.sm,
    gap: Spacing.xs,
  },
  healthyBadgeText: {
    color: '#fff',
    fontSize: FontSize.sm,
    fontWeight: '700',
  },

  /* Info Cards */
  infoCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
    shadowColor: Colors.light.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  infoIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  infoTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.light.text,
  },
  infoText: {
    fontSize: FontSize.md,
    color: Colors.light.textSecondary,
    lineHeight: 24,
  },

  /* Label */
  labelCard: {
    backgroundColor: Colors.light.inputBg,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  labelTitle: {
    fontSize: FontSize.xs,
    color: Colors.light.textTertiary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  labelValue: {
    fontSize: FontSize.sm,
    color: Colors.light.textSecondary,
    fontFamily: 'monospace',
  },
});
