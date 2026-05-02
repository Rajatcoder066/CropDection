/**
 * Prediction detail screen — shows full details of a past scan result.
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as api from '@/services/api';
import { Colors, Spacing, Radius, FontSize, CONFIDENCE_THRESHOLD } from '@/constants/theme';

export default function PredictionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [prediction, setPrediction] = useState<api.PredictionResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      api
        .getPrediction(id)
        .then(setPrediction)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!prediction) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle" size={48} color={Colors.light.textTertiary} />
        <Text style={styles.errorText}>Prediction not found</Text>
      </View>
    );
  }

  const confPercent = Math.round(prediction.confidence * 100);
  const isLow = prediction.confidence < CONFIDENCE_THRESHOLD;
  const confColor =
    prediction.confidence >= 0.8
      ? Colors.primaryLight
      : prediction.confidence >= CONFIDENCE_THRESHOLD
      ? Colors.accent
      : Colors.danger;

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Image */}
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: prediction.imageUrl }}
          style={styles.image}
          defaultSource={require('@/assets/images/icon.png')}
        />
      </View>

      {/* Low Confidence Warning */}
      {isLow && (
        <View style={styles.warningBanner}>
          <Ionicons name="warning" size={20} color={Colors.accent} />
          <Text style={styles.warningText}>
            Low confidence detection — the model may not have been trained on this type of leaf. The result could be inaccurate.
          </Text>
        </View>
      )}

      {/* Disease Name */}
      <Text style={styles.diseaseName}>
        {prediction.disease?.displayName || prediction.predictedLabel.replace(/_/g, ' ')}
      </Text>

      {/* Confidence */}
      <View style={styles.confSection}>
        <View style={styles.confRow}>
          <Text style={styles.confLabel}>Confidence Score</Text>
          <Text style={[styles.confValue, { color: confColor }]}>{confPercent}%</Text>
        </View>
        <View style={styles.gaugeTrack}>
          <View
            style={[styles.gaugeFill, { width: `${confPercent}%`, backgroundColor: confColor }]}
          />
        </View>
      </View>

      {/* Metadata */}
      <View style={styles.metaCard}>
        <MetaRow icon="calendar-outline" label="Date" value={formatDate(prediction.createdAt)} />
        <MetaRow icon="hardware-chip-outline" label="Model" value={prediction.modelName} />
        <MetaRow icon="finger-print-outline" label="Scan ID" value={prediction.id.slice(0, 8) + '...'} />
      </View>

      {/* Disease Info */}
      {prediction.disease && (
        <>
          <InfoSection title="Overview" text={prediction.disease.overview} icon="information-circle" />
          <InfoSection title="Solution" text={prediction.disease.solution} icon="medkit" />

          <TouchableOpacity
            style={styles.viewDiseaseBtn}
            onPress={() =>
              router.push(`/disease/${encodeURIComponent(prediction.disease!.label)}` as any)
            }
            activeOpacity={0.8}>
            <Ionicons name="leaf" size={18} color={Colors.primary} />
            <Text style={styles.viewDiseaseBtnText}>View Disease Library Entry</Text>
            <Ionicons name="arrow-forward" size={16} color={Colors.primary} />
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

function MetaRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.metaRow}>
      <View style={styles.metaLeft}>
        <Ionicons name={icon} size={18} color={Colors.primary} />
        <Text style={styles.metaLabel}>{label}</Text>
      </View>
      <Text style={styles.metaValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

function InfoSection({
  title,
  text,
  icon,
}: {
  title: string;
  text: string;
  icon: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={styles.infoSection}>
      <View style={styles.infoHeader}>
        <Ionicons name={icon} size={20} color={Colors.primary} />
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
  imageWrap: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  image: {
    width: '100%',
    height: 250,
    backgroundColor: Colors.light.inputBg,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.light.warningBg,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  warningText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: '#7A6200',
    lineHeight: 20,
  },
  diseaseName: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    color: Colors.light.text,
    marginBottom: Spacing.md,
  },
  confSection: {
    marginBottom: Spacing.lg,
  },
  confRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  confLabel: {
    fontSize: FontSize.sm,
    color: Colors.light.textSecondary,
    fontWeight: '600',
  },
  confValue: {
    fontSize: FontSize.xl,
    fontWeight: '800',
  },
  gaugeTrack: {
    height: 10,
    backgroundColor: Colors.light.inputBg,
    borderRadius: 5,
    overflow: 'hidden',
  },
  gaugeFill: {
    height: '100%',
    borderRadius: 5,
  },
  metaCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.borderLight,
  },
  metaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  metaLabel: {
    fontSize: FontSize.sm,
    color: Colors.light.textSecondary,
    fontWeight: '500',
  },
  metaValue: {
    fontSize: FontSize.sm,
    color: Colors.light.text,
    fontWeight: '600',
    maxWidth: 180,
  },
  infoSection: {
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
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
  viewDiseaseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: Radius.md,
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  viewDiseaseBtnText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.primary,
  },
});
