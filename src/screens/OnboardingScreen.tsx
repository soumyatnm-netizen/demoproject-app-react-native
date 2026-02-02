import { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Video, ResizeMode } from 'expo-av';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, borderRadius } from '../utils/theme';
import { Button } from '../components/Button';
import { api } from '../utils/api';

const mascotImage = require('../../app/assetsapp/doglook.png');
const mascotVideo = require('../../app/assetsapp/doglook.mp4');
const mascotPoster = require('../../app/assetsapp/doglook.png');

interface OnboardingScreenProps {
  navigation: any;
  onComplete: () => void;
}

export function OnboardingScreen({ navigation, onComplete }: OnboardingScreenProps) {
  const { colors } = useTheme();
  const videoRef = useRef<Video>(null);
  const [step, setStep] = useState(0);
  const [userCategory, setUserCategory] = useState('');
  const [referralSource, setReferralSource] = useState('');
  const [ageRange, setAgeRange] = useState('');
  const [contentGoals, setContentGoals] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<'pro' | 'free' | null>(null);

  const totalSteps = 7;

  const handleSubmit = async () => {
    try {
      await api.submitOnboarding({
        userCategory,
        referralSource,
        ageRange,
        contentGoals,hasCompletedOnboarding: true,
      });
      onComplete();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to complete onboarding');
    }
  };

  const handleProPlan = async () => {
    setSelectedPlan('pro');
    try {
      const resp=await api.submitOnboarding({
        userCategory,
        referralSource,
        ageRange,
        contentGoals,hasCompletedOnboarding: true,
      });
      console.warn("Response of OnBoarding Flow:-",resp);
      
      // Navigate to pricing screen within Main tabs
      navigation.reset({
        index: 0,
        routes: [{ name: 'Main', params: { screen: 'Pricing' } }],
      });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to complete onboarding');
      setSelectedPlan(null);
    }
  };

  const handleFreePlan = async () => {
    setSelectedPlan('free');
    try {
      console.log("Log of params to submit OnBoarding :-", userCategory,
        referralSource,
        ageRange,
        contentGoals,);

      const resp = await api.submitOnboarding({
        userCategory,
        referralSource,
        ageRange,
        contentGoals,hasCompletedOnboarding: true,
      });
      console.warn("Log of pressing free Plan:-", resp);

      onComplete();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to complete onboarding');
      setSelectedPlan(null);
    }
  };

  const renderProgress = () => {
    if (step === 0) return null;

    const progress = (step / 6) * 100;

    return (
      <View style={styles.progressContainer}>
        <Text style={[styles.stepText, { color: colors.textLight }]}>
          Step {step} of 6
        </Text>
        <View style={[styles.progressBar, { backgroundColor: colors.background }]}>
          <View
            style={[
              styles.progressFill,
              { width: `${progress}%`, backgroundColor: colors.primary }
            ]}
          />
        </View>
      </View>
    );
  };

  const renderWelcome = () => (
    <View style={styles.centerContent}>
      <Video
        ref={videoRef}
        source={mascotVideo}
        posterSource={mascotPoster}
        style={styles.mascot}
        resizeMode={ResizeMode.COVER}
        shouldPlay
        isLooping
        usePoster
        isMuted
      />
      <Text style={[styles.title, { color: colors.text }]}>Hi there! 👋</Text>
      <Text style={[styles.subtitle, { color: colors.textLight }]}>
        Let's get to know each other better so I can help you create amazing product content!
      </Text>
      <Button
        title="Get Started"
        onPress={() => setStep(1)}
        style={styles.startButton}
      />
    </View>
  );

  const renderUserCategory = () => (
    <View style={styles.content}>
      <Video
        source={mascotVideo}
        posterSource={mascotPoster}
        style={styles.smallMascot}
        posterStyle={styles.posterMe}
        resizeMode={ResizeMode.COVER}
        shouldPlay
        isLooping
        usePoster
        isMuted
      />
      <Text style={[styles.title, { color: colors.text }]}>What brings you here?</Text>
      <Text style={[styles.subtitle, { color: colors.textLight }]}>
        Select the option that best describes you
      </Text>

      <View style={styles.optionsContainer}>
        {[
          { id: 'ecommerce_owner', title: 'E-commerce Owner', subtitle: 'I sell products online', icon: 'cart' },
          { id: 'designer', title: 'Designer', subtitle: 'I create visual content', icon: 'color-palette' },
          { id: 'photographer', title: 'Photographer', subtitle: 'I capture moments', icon: 'camera' },
          { id: 'just_exploring', title: 'Just Exploring', subtitle: "I'm curious about AI", icon: 'person' },
        ].map((option) => (
          <TouchableOpacity
            key={option.id}
            style={[
              styles.optionCard,
              { backgroundColor: colors.surface },
              userCategory === option.id && { borderColor: colors.primary, borderWidth: 2 },
            ]}
            onPress={() => {
              setUserCategory(option.id);
              setTimeout(() => setStep(2), 300);
            }}
          >
            <View style={[styles.optionIcon, { backgroundColor: colors.primary }]}>
              <Ionicons name={option.icon as any} size={24} color="#fff" />
            </View>
            <View style={styles.optionInfo}>
              <Text style={[styles.optionTitle, { color: colors.text }]}>{option.title}</Text>
              <Text style={[styles.optionSubtitle, { color: colors.textLight }]}>{option.subtitle}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderReferralSource = () => (
    <View style={styles.content}>
      <Video
        source={mascotVideo}
        posterSource={mascotPoster}
        style={styles.smallMascot}
        posterStyle={styles.posterMe}
        resizeMode={ResizeMode.COVER}
        shouldPlay
        isLooping
        usePoster
        isMuted
      />
      <Text style={[styles.title, { color: colors.text }]}>How did you find us?</Text>
      <Text style={[styles.subtitle, { color: colors.textLight }]}>We'd love to know!</Text>

      <View style={styles.gridContainer}>
        {[
          { id: 'instagram', title: 'Instagram', icon: 'logo-instagram' },
          { id: 'tiktok', title: 'TikTok', icon: 'logo-tiktok' },
          { id: 'google', title: 'Google Search', icon: 'search' },
          { id: 'friend', title: 'Friend Referral', icon: 'people' },
          { id: 'other', title: 'Other', icon: 'sparkles' },
        ].map((option) => (
          <TouchableOpacity
            key={option.id}
            style={[
              styles.gridCard,
              { backgroundColor: colors.surface },
              referralSource === option.id && { borderColor: colors.primary, borderWidth: 2 },
            ]}
            onPress={() => {
              setReferralSource(option.id);
              setTimeout(() => setStep(3), 300);
            }}
          >
            <Ionicons name={option.icon as any} size={32} color={colors.primary} />
            <Text style={[styles.gridCardText, { color: colors.text }]}>{option.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderAgeRange = () => (
    <View style={styles.content}>
      <Video
        source={mascotVideo}
        posterSource={mascotPoster}
        style={styles.smallMascot}
        posterStyle={styles.posterMe}
        resizeMode={ResizeMode.COVER}
        shouldPlay
        isLooping
        usePoster
        isMuted
      />
      <Text style={[styles.title, { color: colors.text }]}>What's your age range?</Text>
      <Text style={[styles.subtitle, { color: colors.textLight }]}>
        This helps us personalize your experience
      </Text>

      <View style={styles.pillContainer}>
        {['18-24', '25-34', '35-44', '45-54', '55+'].map((option) => (
          <TouchableOpacity
            key={option}
            style={[
              styles.pillButton,
              { backgroundColor: colors.surface },
              ageRange === option && { backgroundColor: colors.primary },
            ]}
            onPress={() => {
              setAgeRange(option);
              setTimeout(() => setStep(4), 300);
            }}
          >
            <Text
              style={[
                styles.pillText,
                { color: colors.text },
                ageRange === option && { color: '#fff' },
              ]}
            >
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderContentGoals = () => (
    <View style={styles.content}>
      <Video
        source={mascotVideo}
        posterSource={mascotPoster}
        style={styles.smallMascot}
        posterStyle={styles.posterMe}
        resizeMode={ResizeMode.COVER}
        shouldPlay
        isLooping
        usePoster
        isMuted
      />
      <Text style={[styles.title, { color: colors.text }]}>What will you create?</Text>
      <Text style={[styles.subtitle, { color: colors.textLight }]}>
        Select your primary content goal
      </Text>

      <View style={styles.optionsContainer}>
        {[
          { id: 'social_media', title: 'Social Media Content', subtitle: 'Instagram, TikTok, Facebook' },
          { id: 'product_listings', title: 'Product Listings', subtitle: 'Amazon, Shopify, eBay' },
          { id: 'advertising', title: 'Advertising', subtitle: 'Paid ads and campaigns' },
          { id: 'portfolio', title: 'Portfolio', subtitle: 'Showcase my work' },
        ].map((option) => (
          <TouchableOpacity
            key={option.id}
            style={[
              styles.optionCard,
              { backgroundColor: colors.surface },
              contentGoals === option.id && { borderColor: colors.primary, borderWidth: 2 },
            ]}
            onPress={() => {
              setContentGoals(option.id);
              setTimeout(() => setStep(5), 300);
            }}
          >
            <View style={styles.optionInfo}>
              <Text style={[styles.optionTitle, { color: colors.text }]}>{option.title}</Text>
              <Text style={[styles.optionSubtitle, { color: colors.textLight }]}>{option.subtitle}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderTestimonials = () => (
    <View style={styles.centerContent}>
      <Video
        source={mascotVideo}
        posterSource={mascotPoster}
        style={styles.smallMascot}
        posterStyle={styles.posterMe}
        resizeMode={ResizeMode.COVER}
        shouldPlay
        isLooping
        usePoster
        isMuted
      />
      <Text style={styles.starEmoji}>⭐</Text>
      <Text style={[styles.title, { color: colors.text }]}>Join thousands of creators</Text>
      <Text style={[styles.subtitle, { color: colors.textLight }]}>
        See what our community is saying
      </Text>

      <View style={styles.testimonialsContainer}>
        {[
          { name: 'Sarah M.', role: 'E-commerce Owner', text: '"KYG AI transformed my product photos! Sales increased by 40% after using their generated content."', initial: 'S' },
          { name: 'Marcus T.', role: 'Fashion Designer', text: '"The AI understands aesthetics perfectly. My lookbook has never looked better!"', initial: 'M' },
          { name: 'Emily R.', role: 'Photographer', text: '"I use KYG AI to create quick mockups for clients. It saves me hours every week."', initial: 'E' },
        ].map((testimonial, idx) => (
          <View key={idx} style={[styles.testimonialCard, { backgroundColor: colors.surface }]}>
            <View style={styles.testimonialHeader}>
              <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                <Text style={styles.avatarText}>{testimonial.initial}</Text>
              </View>
              <View style={styles.testimonialInfo}>
                <Text style={[styles.testimonialName, { color: colors.text }]}>{testimonial.name}</Text>
                <Text style={[styles.testimonialRole, { color: colors.textLight }]}>{testimonial.role}</Text>
              </View>
              <View style={styles.starsContainer}>
                {[...Array(5)].map((_, i) => (
                  <Text key={i} style={styles.star}>⭐</Text>
                ))}
              </View>
            </View>
            <Text style={[styles.testimonialText, { color: colors.textLight }]}>{testimonial.text}</Text>
          </View>
        ))}
      </View>

      <Button
        title="Continue"
        onPress={() => setStep(6)}
        style={styles.continueButton}
      />
    </View>
  );

  const renderPlanSelection = () => (
    <View style={styles.centerContent}>
      <Video
        source={mascotVideo}
        posterSource={mascotPoster}
        style={styles.smallMascot}
        posterStyle={styles.posterMe}
        resizeMode={ResizeMode.COVER}
        shouldPlay
        isLooping
        usePoster
        isMuted
      />
      <Text style={[styles.title, { color: colors.text }]}>Ready to create magic?</Text>
      <Text style={[styles.subtitle, { color: colors.textLight }]}>
        Choose how you want to get started
      </Text>

      <View style={styles.plansContainer}>
        {/* Pro Plan */}
        <View style={[styles.proPlanCard, { backgroundColor: colors.primary }]}>
          <View style={styles.recommendedBadge}>
            <Text style={styles.recommendedText}>😊 RECOMMENDED</Text>
          </View>
          <Text style={styles.planTitle}>Pro Plan</Text>
          <Text style={styles.planSubtitle}>Unlock your creative potential</Text>

          <View style={styles.featuresList}>
            {[
              'Unlimited AI-generated product images',
              'Professional video creation',
              'Priority processing queue',
              'Featured on our Instagram showcase',
            ].map((feature, idx) => (
              <View key={idx} style={styles.featureRow}>
                <Ionicons name="checkmark-circle" size={18} color="#fff" />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
            <View style={[styles.featureRow, styles.specialFeature]}>
              <Ionicons name="logo-instagram" size={18} color="#fff" />
              <Text style={styles.featureText}>Get featured on our Instagram!</Text>
            </View>
          </View>

          <Button
            title="Start with Pro"
            onPress={handleProPlan}
            loading={selectedPlan === 'pro'}
            disabled={selectedPlan !== null}
            style={styles.proButton}
            textStyle={{ color: colors.primary }}
          />
        </View>

        {/* Free Plan */}
        <View style={[styles.freePlanCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.planTitle, { color: colors.text }]}>Free Plan</Text>
          <Text style={[styles.planSubtitle, { color: colors.textLight }]}>Perfect for trying things out</Text>

          <View style={styles.featuresList}>
            {[
              '1 free image per day',
              '2 daily credits',
            ].map((feature, idx) => (
              <View key={idx} style={styles.featureRow}>
                <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                <Text style={[styles.featureText, { color: colors.text }]}>{feature}</Text>
              </View>
            ))}
          </View>

          <Button
            title="Continue with Free"
            variant="outline"
            onPress={handleFreePlan}
            loading={selectedPlan === 'free'}
            disabled={selectedPlan !== null}
            style={styles.freeButton}
          />
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {renderProgress()}

      {step > 0 && step < 6 && (
        <TouchableOpacity
          style={styles.skipButton}
          onPress={() => setStep(6)}
        >
          <Text style={[styles.skipText, { color: colors.textLight }]}>Skip</Text>
        </TouchableOpacity>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {step === 0 && renderWelcome()}
        {step === 1 && renderUserCategory()}
        {step === 2 && renderReferralSource()}
        {step === 3 && renderAgeRange()}
        {step === 4 && renderContentGoals()}
        {step === 5 && renderTestimonials()}
        {step === 6 && renderPlanSelection()}
      </ScrollView>

      {step > 0 && step < 6 && (
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setStep(step - 1)}
        >
          <Ionicons name="chevron-back" size={20} color={colors.textLight} />
          <Text style={[styles.backText, { color: colors.textLight }]}>Back</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  posterMe: {
    borderRadius: borderRadius.lg,
    height: 120,
    width: 120,
  },
  progressContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  stepText: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  skipButton: {
    position: 'absolute',
    top: spacing.lg + 40,
    right: spacing.lg,
    zIndex: 10,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  content: {
    paddingTop: spacing.xl,
  },
  mascot: {
    width: 120,
    height: 120,
    borderRadius: borderRadius.xl,
    marginBottom: spacing.xl,
  },
  smallMascot: {
    width: 120,
    height: 120,
    borderRadius: borderRadius.lg,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 24,
  },
  startButton: {
    marginTop: spacing.xl,
    minWidth: 200,
  },
  optionsContainer: {
    marginTop: spacing.md,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: 'transparent',
    marginBottom: spacing.md,
  },
  optionIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  optionInfo: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 4,
  },
  optionSubtitle: {
    fontSize: 14,
    lineHeight: 18,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  gridCard: {
    width: '48%',
    aspectRatio: 1.1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'transparent',
    marginBottom: spacing.md,
  },
  gridCardText: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  pillContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: spacing.md,
    gap: spacing.md,
  },
  pillButton: {
    paddingVertical: spacing.md + 4,
    paddingHorizontal: spacing.xl + 4,
    borderRadius: borderRadius.full,
  },
  pillText: {
    fontSize: 16,
    fontWeight: '600',
  },
  starEmoji: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  testimonialsContainer: {
    width: '100%',
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  testimonialCard: {
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    marginBottom: spacing.md,
  },
  testimonialHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  testimonialInfo: {
    flex: 1,
  },
  testimonialName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  testimonialRole: {
    fontSize: 13,
  },
  starsContainer: {
    flexDirection: 'row',
  },
  star: {
    fontSize: 14,
  },
  testimonialText: {
    fontSize: 14,
    lineHeight: 20,
  },
  continueButton: {
    minWidth: 200,
  },
  plansContainer: {
    width: '100%',
    marginTop: spacing.lg,
  },
  proPlanCard: {
    padding: spacing.xl,
    borderRadius: borderRadius.xl,
    marginBottom: spacing.lg,
    position: 'relative',
  },
  recommendedBadge: {
    position: 'absolute',
    top: -10,
    alignSelf: 'center',
    backgroundColor: '#FFD700',
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
  },
  recommendedText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#000',
  },
  planTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginTop: spacing.md,
    marginBottom: 4,
  },
  planSubtitle: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
    marginBottom: spacing.lg,
  },
  featuresList: {
    marginBottom: spacing.lg,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  specialFeature: {
    marginTop: spacing.xs,
  },
  featureText: {
    fontSize: 14,
    color: '#fff',
    flex: 1,
    lineHeight: 20,
  },
  proButton: {
    backgroundColor: '#fff',
  },
  freePlanCard: {
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    marginBottom: spacing.lg,
  },
  freeButton: {
    marginTop: spacing.md,
  },
  completeButton: {
    marginTop: spacing.xl,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.xs,
  },
  backText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
