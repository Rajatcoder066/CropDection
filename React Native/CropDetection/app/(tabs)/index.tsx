/**
 * Home / Scan screen — upload a leaf image for disease prediction.
 * Shows prediction result with confidence gauge and low-confidence warning.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import * as api from '@/services/api';
import { Colors, Spacing, Radius, FontSize, CONFIDENCE_THRESHOLD } from '@/constants/theme';

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<api.PredictionResponse | null>(null);
  const [showResult, setShowResult] = useState(false);

  const pickImage = async (useCamera: boolean) => {
    let permResult;
    if (useCamera) {
      permResult = await ImagePicker.requestCameraPermissionsAsync();
    } else {
      permResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    }

    if (!permResult.granted) {
      Alert.alert('Permission Needed', 'Please allow access to continue.');
      return;
    }

    const pickerResult = useCamera
      ? await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        allowsEditing: true,
        aspect: [1, 1],
      })
      : await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        allowsEditing: true,
        aspect: [1, 1],
      });

    if (!pickerResult.canceled && pickerResult.assets[0]) {
      const asset = pickerResult.assets[0];
      setSelectedImage(asset.uri);
      setResult(null);
      handlePredict(asset.uri, asset.fileName || 'photo.jpg', asset.mimeType || 'image/jpeg');
    }
  };

  const handlePredict = async (uri: string, fileName: string, mimeType: string) => {
    setLoading(true);
    try {
      const res = await api.predict(uri, fileName, mimeType);
      setResult(res);
      setShowResult(true);
    } catch (err: any) {
      const isNetworkError = err.message?.includes('Network Error');
      Alert.alert(
        isNetworkError ? 'Connection Error' : 'Prediction Failed',
        err.message || 'Could not analyze the image. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const isLowConfidence = result && result.confidence < CONFIDENCE_THRESHOLD;
  const confidencePercent = result ? Math.round(result.confidence * 100) : 0;
  const confidenceColor = !result
    ? Colors.light.textTertiary
    : result.confidence >= 0.8
      ? Colors.primaryLight
      : result.confidence >= CONFIDENCE_THRESHOLD
        ? Colors.accent
        : Colors.danger;

  const firstName = user?.fullName?.split(' ')[0] || 'Farmer';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Greeting */}
        <View style={styles.greetingRow}>
          <View>
            <Text style={styles.greeting}>Hello, {firstName} 👋</Text>
            <Text style={styles.greetingSub}>Scan a leaf to detect diseases</Text>
          </View>
          <View style={styles.avatarCircle}>
            <Ionicons name="person" size={24} color={Colors.primary} />
          </View>
        </View>

        {/* Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroLeft}>
            <Text style={styles.heroTitle}>Protect Your Crops</Text>
            <Text style={styles.heroDesc}>
              Take a photo or upload an image of a diseased leaf to get an instant diagnosis.
            </Text>
          </View>
          <View style={styles.heroIconWrap}>
            <Ionicons name="leaf" size={56} color="rgba(255,255,255,0.3)" />
          </View>
        </View>

        {/* Action Buttons */}
        <Text style={styles.sectionTitle}>Choose Method</Text>
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => pickImage(true)}
            activeOpacity={0.8}>
            <View style={[styles.actionIconWrap, { backgroundColor: Colors.light.successBg }]}>
              <Ionicons name="camera" size={28} color={Colors.primary} />
            </View>
            <Text style={styles.actionLabel}>Camera</Text>
            <Text style={styles.actionHint}>Take a photo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => pickImage(false)}
            activeOpacity={0.8}>
            <View style={[styles.actionIconWrap, { backgroundColor: Colors.light.warningBg }]}>
              <Ionicons name="images" size={28} color={Colors.accent} />
            </View>
            <Text style={styles.actionLabel}>Gallery</Text>
            <Text style={styles.actionHint}>Pick an image</Text>
          </TouchableOpacity>
        </View>

        {/* Loading State */}
        {loading && (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Analyzing leaf image...</Text>
            <Text style={styles.loadingHint}>This may take a few seconds</Text>
          </View>
        )}

        {/* Selected Image Preview */}
        {selectedImage && !loading && (
          <View style={styles.previewCard}>
            <Image source={{ uri: selectedImage }} style={styles.previewImage} />
          </View>
        )}

        {/* Quick Tips */}
        <Text style={styles.sectionTitle}>Tips for Best Results</Text>
        <View style={styles.tipCard}>
          <TipRow icon="sunny" text="Ensure good lighting — avoid shadows" />
          <TipRow icon="crop" text="Focus on the affected leaf area" />
          <TipRow icon="water" text="Avoid wet or blurry images" />
          <TipRow icon="close-circle" text="Crop out background distractions" />
        </View>
      </ScrollView>

      {/* Result Modal */}
      <Modal visible={showResult} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowResult(false)}>
              <Ionicons name="close-circle" size={32} color={Colors.light.textTertiary} />
            </TouchableOpacity>

            <Text style={styles.modalTitle}>Scan Result</Text>

            {selectedImage && (
              <Image source={{ uri: selectedImage }} style={styles.modalImage} />
            )}

            {result && (
              <>
                {/* Low Confidence Warning */}
                {isLowConfidence && (
                  <View style={styles.warningBanner}>
                    <Ionicons name="warning" size={20} color={Colors.accent} />
                    <Text style={styles.warningText}>
                      Low confidence — the model may not recognize this leaf. The result could be inaccurate.
                    </Text>
                  </View>
                )}

                {/* Disease Name */}
                <Text style={styles.diseaseName}>
                  {result.disease?.displayName || result.predictedLabel.replace(/_/g, ' ')}
                </Text>

                {/* Confidence Gauge */}
                <View style={styles.confidenceRow}>
                  <Text style={styles.confidenceLabel}>Confidence</Text>
                  <Text style={[styles.confidenceValue, { color: confidenceColor }]}>
                    {confidencePercent}%
                  </Text>
                </View>
                <View style={styles.gaugeTrack}>
                  <View
                    style={[
                      styles.gaugeFill,
                      { width: `${confidencePercent}%`, backgroundColor: confidenceColor },
                    ]}
                  />
                </View>

                {/* Disease Info */}
                {result.disease && (
                  <>
                    <View style={styles.infoSection}>
                      <Text style={styles.infoLabel}>Overview</Text>
                      <Text style={styles.infoText}>{result.disease.overview}</Text>
                    </View>
                    <View style={styles.infoSection}>
                      <Text style={styles.infoLabel}>Solution</Text>
                      <Text style={styles.infoText}>{result.disease.solution}</Text>
                    </View>
                  </>
                )}

                {/* View Full Details */}
                {result.disease && (
                  <TouchableOpacity
                    style={styles.detailBtn}
                    onPress={() => {
                      setShowResult(false);
                      router.push(`/disease/${encodeURIComponent(result.disease!.label)}` as any);
                    }}>
                    <Text style={styles.detailBtnText}>View Full Details</Text>
                    <Ionicons name="arrow-forward" size={18} color={Colors.primary} />
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function TipRow({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.tipRow}>
      <Ionicons name={icon} size={18} color={Colors.primary} style={{ marginRight: 10 }} />
      <Text style={styles.tipText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 120,
  },
  greetingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  greeting: {
    fontSize: FontSize.xl,
    fontWeight: '800',
    color: Colors.light.text,
  },
  greetingSub: {
    fontSize: FontSize.sm,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.light.successBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroCard: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    overflow: 'hidden',
  },
  heroLeft: {
    flex: 1,
    marginRight: Spacing.md,
  },
  heroTitle: {
    fontSize: FontSize.xl,
    fontWeight: '800',
    color: '#fff',
    marginBottom: Spacing.xs,
  },
  heroDesc: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 20,
  },
  heroIconWrap: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: Spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  actionCard: {
    flex: 1,
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
    shadowColor: Colors.light.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  actionIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  actionLabel: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.light.text,
  },
  actionHint: {
    fontSize: FontSize.xs,
    color: Colors.light.textTertiary,
    marginTop: 2,
  },
  loadingCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  loadingText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.light.text,
    marginTop: Spacing.md,
  },
  loadingHint: {
    fontSize: FontSize.sm,
    color: Colors.light.textTertiary,
    marginTop: Spacing.xs,
  },
  previewCard: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: Radius.lg,
  },
  tipCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  tipText: {
    fontSize: FontSize.sm,
    color: Colors.light.textSecondary,
    flex: 1,
  },

  /* Modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.light.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
    maxHeight: '90%',
  },
  modalClose: {
    alignSelf: 'flex-end',
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    fontSize: FontSize.xl,
    fontWeight: '800',
    color: Colors.light.text,
    marginBottom: Spacing.md,
  },
  modalImage: {
    width: '100%',
    height: 180,
    borderRadius: Radius.md,
    marginBottom: Spacing.md,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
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
    lineHeight: 18,
  },
  diseaseName: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    color: Colors.light.text,
    marginBottom: Spacing.sm,
  },
  confidenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  confidenceLabel: {
    fontSize: FontSize.sm,
    color: Colors.light.textSecondary,
  },
  confidenceValue: {
    fontSize: FontSize.lg,
    fontWeight: '800',
  },
  gaugeTrack: {
    height: 8,
    backgroundColor: Colors.light.inputBg,
    borderRadius: 4,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  gaugeFill: {
    height: '100%',
    borderRadius: 4,
  },
  infoSection: {
    marginBottom: Spacing.md,
  },
  infoLabel: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  infoText: {
    fontSize: FontSize.md,
    color: Colors.light.textSecondary,
    lineHeight: 22,
  },
  detailBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    marginTop: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: Radius.md,
    gap: Spacing.sm,
  },
  detailBtnText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.primary,
  },
});
