import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Image,
  TextInput,
  ScrollView,
  Alert,
  Text,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideOutLeft,
  useSharedValue,
} from "react-native-reanimated";

import { ThemedText } from "../components/ThemedText";
import { ThemedView } from "../components/ThemedView";
// import { useTheme } from '../contexts/ThemeContext';
import { Button } from "../components/Button";
import { MascotBadge } from "../components/MascotBadge";
import { ProgressBar } from "../components/ProgressBar";
import { useTheme } from "../hooks/useTheme";
import { api } from "../utils/api";
import { storage, Generation } from "../lib/storage";
import { Spacing, BorderRadius, Fonts, Shadows, colors } from "../utils/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { createGenerationApi, createGenerationApiViaCreate } from "../services/api/postRequest";
import { SafeAreaView } from 'react-native-safe-area-context';

type ContentType = "image" | "image_video";
type WizardStep = 1 | 2 | 3 | 4;

const EXAMPLE_PROMPTS = [
  "Elegant product photography",
  "Lifestyle setting",
  "White background, studio lighting",
  "E-commerce ready",
];

const CreateScreen = () => {
  const { theme } = useTheme();

  const [step, setStep] = useState<WizardStep>(1);
  const [contentType, setContentType] = useState<ContentType | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [productDescription, setProductDescription] = useState("");
  const [credits, setCredits] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  // const [progressStep, setProgressStep] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [processingMessage, setProcessingMessage] = useState("Analyzing your product...");
  const [generating, setGenerating] = useState(false);

  // Animated values for text and header
  const insets = useSafeAreaInsets();

  // Load credits on mount
  useEffect(() => {
    loadCredits();
  }, []);

  const loadCredits = async () => {
    try {
      const response = await api.getCredits();
      setCredits(response.credits || 0);
    } catch (error) {
      console.error('Failed to load credits:', error);
    }
  };

  const creditsRequired = contentType === "image" ? 2 : 10;
  const hasEnoughCredits = credits >= creditsRequired;

  // Step descriptions for better UX
  const stepDescriptions = {
    1: "Select content type",
    2: "Upload product photo",
    3: "Add description (optional)",
    4: "Review & create",
  };

  // Processing messages based on progress
  const getProcessingMessage = useCallback((currentProgress: number) => {
    if (currentProgress < 25) return "📸 Analyzing your product...";
    if (currentProgress < 50) return "✨ Applying AI enhancements...";
    if (currentProgress < 75) return "🎨 Creating variations...";
    if (currentProgress < 90) return "🔍 Fine-tuning details...";
    return "🎉 Finalizing your content...";
  }, []);

  const handleSelectContentType = (type: ContentType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setContentType(type);
    setStep(2);
  };

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photo library');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0]?.base64) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setSelectedImage(base64Image);
      setFileName(result?.assets[0]);
    }
  };

  const handleContinueToDescription = () => {
    if (selectedImage) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setStep(3);
    }
  };

  const handleGenerate = async () => {
    // Credit validation
    if (!contentType || !selectedImage) {
      Alert.alert("Missing Information", "Please complete all required steps");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    if (!hasEnoughCredits) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        "Insufficient Credits",
        `You need ${creditsRequired} credits but only have ${credits}. Purchase more credits to continue.`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Buy Credits", onPress: () => console.log("Open store") },
        ]
      );
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setStep(4);
    setIsProcessing(true);
    setProgress(0);
    setProcessingMessage("📸 Analyzing your product...");
    setGenerating(true);

    const newGeneration: Generation = {
      id: Date.now().toString(),
      type: contentType!,
      productName: productDescription || "Product",
      prompt: productDescription,
      status: "processing",
      creditsUsed: creditsRequired,
      imageUri: selectedImage!,
      submittedAt: new Date().toISOString(),
    };

    let progressInterval: NodeJS.Timeout | null = null;

    try {
      await storage.addGeneration(newGeneration);
      // const fileName =
      //   result.assets[0].fileName ??
      //   `image_${Date.now()}.jpg`;
      // Call actual API
      const param = {
        type: contentType,
        fileName: fileName?.fileName ?? `image_${Date.now()}.jpg`,
        prompt: productDescription,
        imageBase64: fileName?.base64,
        // product_image:fileName?.base64,
        // imageBase64: selectedImage,
        product_image: selectedImage,
      };

      console.log("Creating generation Params:", param);
      // const resp = await api.createGeneration(param);
      const resp = await createGenerationApi(param);
      console.log("Generation response:", resp);

      // Realistic progress simulation with variable increments
      let currentProgress = 0;
      progressInterval = setInterval(() => {
        const increment = currentProgress < 30
          ? Math.random() * 12 + 3
          : currentProgress < 60
            ? Math.random() * 8 + 2
            : currentProgress < 85
              ? Math.random() * 5 + 1
              : Math.random() * 3;

        currentProgress = Math.min(currentProgress + increment, 95);
        setProgress(currentProgress);
        setProcessingMessage(getProcessingMessage(currentProgress));
      }, 400);

      // Complete after realistic delay
      setTimeout(async () => {
        if (progressInterval) clearInterval(progressInterval);
        setProgress(100);
        setProcessingMessage("✅ Your content is ready!");

        setTimeout(async () => {
          setIsProcessing(false);
          setIsComplete(true);
          setGeneratedImage(selectedImage);
          setGenerating(false);

          await storage.updateGeneration(newGeneration.id, {
            status: "completed",
            completedAt: new Date().toISOString(),
          });

          // Reload credits
          await loadCredits();

          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }, 800);
      }, 4500);
    } catch (error: any) {
      console.log("Generation error:", error);
      if (progressInterval) clearInterval(progressInterval);
      setIsProcessing(false);
      setGenerating(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        "Generation Failed",
        error.message || "An error occurred while generating your content. Please try again.",
        [{ text: "OK", onPress: () => setStep(3) }]
      );
    }
  };

  const handleAddPrompt = (prompt: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setProductDescription((prev) =>
      prev ? `${prev}, ${prompt.toLowerCase()}` : prompt
    );
  };

  const handleCreateAnother = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep(1);
    setContentType(null);
    setSelectedImage(null);
    setProductDescription("");
    setIsProcessing(false);
    setProgress(0);
    setIsComplete(false);
    setGeneratedImage(null);
    loadCredits();
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step > 1 && !isProcessing) {
      setStep((prev) => (prev - 1) as WizardStep);
    }
  };

  const renderStep1 = () => (
    <Animated.View
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(200)}
      style={styles.stepContainer}
    >
      <View style={styles.stepHeader}>
        <MascotBadge type="sparkle" size="medium" />
        <ThemedText
          type="h3"
          style={[styles.stepTitle, { fontFamily: Fonts.display }]}
        >
          What would you like to create?
        </ThemedText>
        <ThemedText
          type="body"
          style={[styles.stepSubtitle, { color: theme.textSecondary }]}
        >
          Choose your content type
        </ThemedText>
      </View>

      <View style={styles.optionsContainer}>
        <Pressable
          onPress={() => handleSelectContentType("image")}
          style={({ pressed }) => [
            styles.optionCard,
            {
              backgroundColor: theme.backgroundDefault,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
            Shadows.card,
          ]}
        >
          <View
            style={[
              styles.optionIconContainer,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <Feather name="image" size={32} color={theme.primary} />
          </View>
          <ThemedText type="h4" style={styles.optionTitle}>
            Professional Images
          </ThemedText>
          <View
            style={[
              styles.creditBadge,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <Feather name="zap" size={14} color={theme.primary} />
            <ThemedText type="small" style={{ fontWeight: "600" }}>
              2 credits
            </ThemedText>
          </View>
          <ThemedText
            type="small"
            style={[styles.optionDescription, { color: theme.textSecondary }]}
          >
            AI-enhanced product photos
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={() => handleSelectContentType("image_video")}
          style={({ pressed }) => [
            styles.optionCard,
            {
              backgroundColor: theme.backgroundDefault,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
            Shadows.card,
          ]}
        >
          <View style={styles.bestValueBadge}>
            <LinearGradient
              colors={[theme.gradientStart, theme.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.bestValueGradient}
            >
              <Feather name="award" size={12} color="#fff" />
              <ThemedText
                type="small"
                style={{ color: "#fff", fontWeight: "600", marginLeft: 4 }}
              >
                Best Value
              </ThemedText>
            </LinearGradient>
          </View>
          <View
            style={[
              styles.optionIconContainer,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <Feather name="video" size={32} color={theme.primary} />
          </View>
          <ThemedText type="h4" style={styles.optionTitle}>
            Images + Video
          </ThemedText>
          <View
            style={[
              styles.creditBadge,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <Feather name="zap" size={14} color={theme.primary} />
            <ThemedText type="small" style={{ fontWeight: "600" }}>
              10 credits
            </ThemedText>
          </View>
          <ThemedText
            type="small"
            style={[styles.optionDescription, { color: theme.textSecondary }]}
          >
            Complete marketing package
          </ThemedText>
        </Pressable>
      </View>

      <View
        style={[
          styles.creditsInfo,
          { backgroundColor: theme.backgroundSecondary },
        ]}
      >
        <Feather name="info" size={16} color={theme.textSecondary} />
        <ThemedText
          type="small"
          style={{ color: theme.textSecondary, marginLeft: Spacing.sm }}
        >
          You have{" "}
          <ThemedText type="small" style={{ fontWeight: "700" }}>
            {credits} credits
          </ThemedText>{" "}
          available
        </ThemedText>
      </View>
    </Animated.View>
  );

  const renderStep2 = () => (
    <Animated.View
      entering={SlideInRight.duration(300)}
      exiting={SlideOutLeft.duration(200)}
      style={styles.stepContainer}
    >
      <View style={styles.stepHeader}>
        <ThemedText
          type="h3"
          style={[styles.stepTitle, { fontFamily: Fonts.display }]}
        >
          Upload your product photo
        </ThemedText>
        <ThemedText
          type="body"
          style={[styles.stepSubtitle, { color: theme.textSecondary }]}
        >
          Use a clear photo with good lighting
        </ThemedText>
      </View>

      <Pressable
        onPress={handlePickImage}
        style={[
          styles.uploadZone,
          {
            backgroundColor: theme.backgroundDefault,
            borderColor: theme.border,
          },
        ]}
      >
        {selectedImage ? (
          <Image source={{ uri: selectedImage }} style={styles.previewImage} />
        ) : (
          <>
            <MascotBadge type="upload" size="medium" />
            <ThemedText type="body" style={{ marginTop: Spacing.lg }}>
              Tap to select a photo
            </ThemedText>
            <ThemedText
              type="small"
              style={{ color: theme.textSecondary, marginTop: Spacing.xs }}
            >
              PNG, JPG up to 10MB
            </ThemedText>
          </>
        )}
      </Pressable>

      {selectedImage ? (
        <Pressable onPress={handlePickImage} style={styles.changePhotoButton}>
          <ThemedText type="link">Change Photo</ThemedText>
        </Pressable>
      ) : null}

      <View style={styles.navigationButtons}>
        <Button
          title="Continue"
          onPress={handleContinueToDescription}
          disabled={!selectedImage}
          style={{ flex: 1 }}
        />
        <Pressable onPress={handleBack}>
          <View style={[styles.secondaryBtn, { backgroundColor: theme.backgroundSecondary }]}>
            <ThemedText type="small" style={{ fontWeight: "600" }}>Back</ThemedText>
          </View>
        </Pressable>
      </View>
    </Animated.View>
  );

  const renderStep3 = () => (
    <Animated.View
      entering={SlideInRight.duration(300)}
      exiting={SlideOutLeft.duration(200)}
      style={styles.stepContainer}
    >
      <View style={styles.stepHeader}>
        <MascotBadge type="palette" size="small" delay={100} />
        <ThemedText
          type="h3"
          style={[styles.stepTitle, { fontFamily: Fonts.display }]}
        >
          Describe your product
        </ThemedText>
        <ThemedText
          type="body"
          style={[styles.stepSubtitle, { color: theme.textSecondary }]}
        >
          Help our AI understand your vision (optional)
        </ThemedText>
      </View>

      <View
        style={[
          styles.textAreaContainer,
          {
            backgroundColor: theme.backgroundDefault,
            borderColor: theme.border,
          },
        ]}
      >
        <TextInput
          style={[styles.textArea, { color: theme.text }]}
          placeholder="E.g., Red leather handbag, luxury fashion brand, elegant and sophisticated..."
          placeholderTextColor={theme.textSecondary}
          value={productDescription}
          onChangeText={setProductDescription}
          multiline
          textAlignVertical="top"
          maxLength={500}
        />
        <ThemedText
          type="small"
          style={[styles.charCount, { color: theme.textSecondary }]}
        >
          {productDescription.length}/500
        </ThemedText>
      </View>

      <View style={styles.promptChips}>
        <ThemedText
          type="small"
          style={{ color: theme.textSecondary, marginBottom: Spacing.sm }}
        >
          Quick suggestions:
        </ThemedText>
        <ScrollView
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContainer}
        >
          {EXAMPLE_PROMPTS.map((prompt, index) => (
            <Pressable
              key={index}
              onPress={() => handleAddPrompt(prompt)}
              style={[
                styles.chip,
                { backgroundColor: theme.backgroundSecondary },
              ]}
            >
              <ThemedText type="small">{prompt}</ThemedText>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {!hasEnoughCredits ? (
        <View
          style={[
            styles.warningBanner,
            { backgroundColor: `${theme.warning}20` },
          ]}
        >
          <Feather name="alert-circle" size={18} color={theme.warning} />
          <ThemedText
            type="small"
            style={{ color: theme.warning, marginLeft: Spacing.sm, flex: 1 }}
          >
            You need {creditsRequired} credits but only have {credits}
          </ThemedText>
        </View>
      ) : null}

      <View style={styles.navigationButtons}>
        <Button
          title={`Generate (${creditsRequired} credits)`}
          onPress={handleGenerate}
          disabled={!hasEnoughCredits || generating}
          style={{ flex: 2 }}
        />
        <Pressable onPress={handleBack} >
          <View style={[styles.secondaryBtn, { backgroundColor: theme.backgroundSecondary }]}>
            <ThemedText type="small" style={{ fontWeight: "600" }}>Back</ThemedText>
          </View>
        </Pressable>
      </View>
    </Animated.View>
  );

  const renderStep4 = () => (
    <Animated.View
      entering={FadeIn.duration(300)}
      style={styles.stepContainer}
    >
      {isProcessing ? (
        <View style={styles.processingContainer}>
          <MascotBadge type="rocket" size="large" />
          <Animated.View entering={FadeIn.delay(200).duration(400)}>
            <ThemedText
              type="h3"
              style={[
                styles.processingTitle,
                { fontFamily: Fonts.display, marginTop: Spacing["2xl"] },
              ]}
            >
              Creating your content...
            </ThemedText>
          </Animated.View>

          <View style={styles.progressContainer}>
            <ProgressBar progress={Math.min(progress, 100)} />
            <View style={styles.progressInfoRow}>
              <ThemedText
                type="small"
                style={[styles.progressText, { color: theme.textSecondary }]}
              >
                {Math.round(Math.min(progress, 100))}% complete
              </ThemedText>
              <ThemedText
                type="small"
                style={{ color: theme.primary, fontWeight: "600" }}
              >
                {contentType === "image" ? "2 credits" : "10 credits"} • {creditsRequired === 2 ? "~1 min" : "~2 mins"}
              </ThemedText>
            </View>
          </View>

          <Animated.View
            entering={FadeIn.delay(100).duration(400)}
            style={styles.messageBox}
          >
            <View style={[styles.messageBadge, { backgroundColor: theme.backgroundSecondary }]}>
              <Feather name="info" size={16} color={theme.primary} />
              <ThemedText
                type="small"
                style={{
                  marginLeft: Spacing.sm,
                  color: theme.text,
                  fontWeight: "500",
                  flex: 1,
                }}
              >
                {processingMessage}
              </ThemedText>
            </View>
          </Animated.View>

          <View style={styles.stepsIndicator}>
            {[
              { label: "Analyzing", done: progress > 15 },
              { label: "Creating", done: progress > 45 },
              { label: "Enhancing", done: progress > 75 },
            ].map((step, idx) => (
              <View key={idx} style={styles.stepIndicatorItem}>
                <View
                  style={[
                    styles.stepIndicatorDot,
                    {
                      backgroundColor: step.done ? theme.primary : theme.backgroundSecondary,
                      borderColor: step.done ? theme.primary : theme.border,
                    },
                  ]}
                >
                  {step.done && <Feather name="check" size={12} color="#fff" />}
                </View>
                <ThemedText type="small" style={{ marginTop: Spacing.xs, textAlign: "center" }}>
                  {step.label}
                </ThemedText>
              </View>
            ))}
          </View>
        </View>
      ) : isComplete ? (
        <Animated.View
          entering={FadeIn.duration(400)}
          style={styles.completedContainer}
        >
          <View style={styles.successIcon}>
            <Feather name="check-circle" size={80} color={theme.primary} />
          </View>
          <Animated.View entering={FadeIn.delay(200).duration(400)}>
            <ThemedText
              type="h3"
              style={[styles.completedTitle, { fontFamily: Fonts.display }]}
            >
              Content Created! 🎉
            </ThemedText>
          </Animated.View>
          <Animated.View entering={FadeIn.delay(300).duration(400)}>
            <ThemedText
              type="body"
              style={[styles.completedSubtitle, { color: theme.textSecondary }]}
            >
              Your {contentType === "image" ? "professional images" : "images and video"} are ready to download
            </ThemedText>
          </Animated.View>

          {generatedImage ? (
            <Animated.View
              entering={FadeIn.delay(400).duration(400)}
              style={styles.resultPreview}
            >
              <Image
                source={{ uri: generatedImage }}
                style={styles.resultImage}
              />
            </Animated.View>
          ) : null}

          <Animated.View
            entering={FadeIn.delay(500).duration(400)}
            style={styles.resultActions}
          >
            <Button
              title="📥 Download"
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                Alert.alert("Success", "Download started");
              }}
              style={{ flex: 1 }}
            />
          </Animated.View>

          <Animated.View entering={FadeIn.delay(600).duration(400)}>
            <Pressable onPress={handleCreateAnother} style={styles.createAnotherButton}>
              <ThemedText type="link">✨ Create Another</ThemedText>
            </Pressable>
          </Animated.View>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
  const progressSteps = ((step - 1) / 3) * 100;
  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <View style={styles.header}>
        <View style={styles.progressInfo}>
          <Text style={styles.stepText}>Step {step} of 4</Text>
          <Text style={styles.creditsText}>{credits} credits</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progressSteps}%` }]} />
        </View>
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}
      </ScrollView>
    </ThemedView>
  );
}

export default CreateScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
  },
  header: {
    padding: Spacing.md,
    paddingTop: Spacing.sm,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  stepText: {
    fontSize: 14,
    color: colors.textLight,
  },
  creditsText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 12,
  },
  content: {
    flexGrow: 1,
    padding: Spacing.lg,
  },
  stepContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIndicator: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stepContainer: {
    flex: 1,
    marginBottom: Spacing.lg,
  },
  stepHeader: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  stepTitle: {
    marginTop: Spacing.lg,
    textAlign: "center",
  },
  stepSubtitle: {
    textAlign: "center",
    marginTop: Spacing.sm,
  },
  optionsContainer: {
    gap: Spacing.lg,
  },
  optionCard: {
    padding: Spacing["2xl"],
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  optionIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  optionTitle: {
    marginBottom: Spacing.sm,
  },
  creditBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  optionDescription: {
    textAlign: "center",
  },
  bestValueBadge: {
    position: "absolute",
    top: Spacing.md,
    right: Spacing.md,
  },
  bestValueGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  creditsInfo: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginVertical: Spacing["2xl"],
  },
  uploadZone: {
    height: 280,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  uploadPlaceholder: {
    width: 100,
    height: 100,
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  changePhotoButton: {
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  secondaryBtn: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  navigationButtons: {
    marginTop: "auto",
    paddingTop: Spacing["2xl"],
    justifyContent: 'center',
    gap: 10,
  },
  textAreaContainer: {
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
    minHeight: 150,
  },
  textArea: {
    fontSize: 16,
    lineHeight: 24,
    minHeight: 100,
  },
  charCount: {
    textAlign: "right",
    marginTop: Spacing.sm,
  },
  promptChips: {
    marginTop: Spacing.lg,
  },
  chipsContainer: {
    gap: Spacing.sm,
    flexWrap: "wrap",
    flexDirection: "row",
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  warningBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.lg,
  },
  processingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing["2xl"],
  },
  processingTitle: {
    textAlign: "center",
  },
  processingSubtitle: {
    textAlign: "center",
    marginTop: Spacing.sm,
  },
  progressContainer: {
    width: "100%",
    marginTop: Spacing["2xl"],
  },
  progressInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: Spacing.md,
  },
  progressText: {
    textAlign: "center",
    marginTop: Spacing.md,
  },
  messageBox: {
    marginTop: Spacing["2xl"],
    width: "100%",
  },
  messageBadge: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
  },
  stepsIndicator: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginTop: Spacing["2xl"],
  },
  stepIndicatorItem: {
    alignItems: "center",
  },
  stepIndicatorDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
  },
  successIcon: {
    marginBottom: Spacing["2xl"],
  },
  completedContainer: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.lg,
  },
  celebrationImage: {
    width: 120,
    height: 120,
  },
  completedTitle: {
    marginTop: Spacing.lg,
    textAlign: "center",
  },
  completedSubtitle: {
    textAlign: "center",
    marginTop: Spacing.sm,
  },
  resultPreview: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    marginTop: Spacing["2xl"],
  },
  resultImage: {
    width: "100%",
    height: "100%",
  },
  resultActions: {
    flexDirection: "row",
    width: "100%",
    marginTop: Spacing["2xl"],
    gap: Spacing.md,
    justifyContent: 'center'
  },
  createAnotherButton: {
    paddingVertical: Spacing.lg,
    marginTop: Spacing.md,
    alignItems: "center",
  },
});
