import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from '../components/Button';
import { api } from '../utils/api';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface Plan {
  id: number;
  name: string;
  price: number;
  credits: number;
  features: string[];
  icon?: string;
  isPopular?: boolean;
}

const PLAN_ICONS: { [key: string]: string } = {
  'lite': 'flash',
  'starter': 'star',
  'growth': 'trophy',
  'scale-up': 'diamond',
  'scale up': 'diamond',
};

export function PricingScreen() {
  const { colors } = useTheme();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState<number | null>(null);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const response = await api.getSubscriptionPlans();
      const apiPlans = response.plans || response || [];
      
      // Map API plans to include icons and popular flag
      const mappedPlans = apiPlans.map((plan: any) => {
        const planNameLower = plan.name.toLowerCase();
        const icon = PLAN_ICONS[planNameLower] || 'flash';
        const isPopular = planNameLower.includes('growth');
        
        return {
          ...plan,
          icon,
          isPopular,
        };
      });
      
      setPlans(mappedPlans);
    } catch (error) {
      console.error('Failed to load plans:', error);
      Alert.alert('Error', 'Failed to load subscription plans');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = async (plan: Plan) => {
    setSubscribing(plan.id);
    try {
      // Create subscription via API
      console.log("Creating subscription for plan:", plan);
      const response = await api.createSubscription(plan.id);
      
      if (response.clientSecret) {
        // Open Stripe checkout with client secret
        const checkoutUrl = `https://kygai.co/checkout?client_secret=${response.clientSecret}&subscription_id=${response.subscriptionId}`;
        await Linking.openURL(checkoutUrl);
      } else {
        throw new Error('No client secret received');
      }
    } catch (error: any) {
      console.error('Subscription creation failed:', error);
      Alert.alert('Error', error.message || 'Failed to create subscription');
    } finally {
      setSubscribing(null);
    }
  };
console.log("plans are:",plans);
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Text style={[styles.title, { color: colors.text }]}>Choose Your Plan</Text>
        <Text style={[styles.subtitle, { color: colors.textLight }]}>
          Unlock the full power of AI-generated content
        </Text>

        {/* Credit Info Badge */}
        <View style={[styles.creditInfoBadge, { backgroundColor: colors.surface }]}>
          <Text style={[styles.creditInfoText, { color: colors.text }]}>Images: 2 credits</Text>
          <View style={[styles.creditDivider, { backgroundColor: colors.background }]} />
          <Text style={[styles.creditInfoText, { color: colors.text }]}>Videos: 10 credits</Text>
        </View>

        {/* Free Plan Card */}
        <View style={[styles.freePlanCard, { backgroundColor: colors.surface }]}>
          <View style={styles.freePlanContent}>
            <View style={styles.freePlanIconContainer}>
              <Text style={styles.freePlanIcon}>🎁</Text>
            </View>
            <View style={styles.freePlanInfo}>
              <Text style={[styles.freePlanTitle, { color: colors.text }]}>Free Plan</Text>
              <Text style={[styles.freePlanSubtitle, { color: colors.textLight }]}>1 image per day, no credit card</Text>
            </View>
            <View style={[styles.freePlanBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.freePlanBadgeText}>2 daily credits</Text>
            </View>
          </View>
        </View>

        {/* Loading State */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.textLight }]}>Loading plans...</Text>
          </View>
        ) : (
          /* Plans Grid */
          <View style={styles.plansGrid}>
            {plans.map((plan, index) => (
              <View key={plan.id} style={styles.planCardWrapper}>
                <View
                  style={[
                    styles.planCard,
                    { backgroundColor: colors.surface },
                    plan.isPopular && [styles.planCardPopular, { borderColor: colors.primary }],
                  ]}
                >
                  {plan.isPopular && (
                    <View style={[styles.popularBadge, { backgroundColor: colors.primary }]}>
                      <Ionicons name="star" size={10} color="#fff" />
                      <Text style={styles.popularBadgeText}>Most Popular</Text>
                    </View>
                  )}

                  {/* Plan Icon */}
                  <View style={[
                    styles.planIconContainer,
                    { backgroundColor: colors.background },
                    plan.isPopular && [styles.planIconPopular, { backgroundColor: colors.primary + '20' }]
                  ]}>
                    <Ionicons 
                      name={plan.icon as any || 'flash'} 
                      size={24} 
                      color={plan.isPopular ? colors.primary : colors.text} 
                    />
                  </View>

                  {/* Plan Name */}
                  <Text style={[styles.planName, { color: colors.text }]}>{plan.name}</Text>

                  {/* Price */}
                  <View style={styles.planPriceContainer}>
                    <Text style={[styles.planPrice, { color: colors.text }]}>${plan.price}</Text>
                    <Text style={[styles.planPricePeriod, { color: colors.textLight }]}>/mo</Text>
                  </View>

                  {/* Credits Badge */}
                  <View style={[styles.creditsbadge, { backgroundColor: colors.background }]}>
                    <Text style={[styles.creditsBadgeText, { color: colors.primary }]}>{plan.credits} credits</Text>
                  </View>

                  {/* Features */}
                  <View style={styles.planFeatures}>
                    {plan.features.slice(0, 3).map((feature, idx) => (
                      <View key={idx} style={styles.featureRow}>
                        <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                        <Text style={[styles.featureText, { color: colors.textLight }]}>{feature}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Subscribe Button */}
                  <TouchableOpacity
                    style={[
                      styles.subscribeButton,
                      { backgroundColor: colors.background },
                      plan.isPopular && [styles.subscribeButtonPopular, { backgroundColor: colors.primary }],
                      subscribing === plan.id && styles.subscribeButtonDisabled,
                    ]}
                    onPress={() => handleSelectPlan(plan)}
                    disabled={subscribing !== null}
                  >
                    {subscribing === plan.id ? (
                      <ActivityIndicator size="small" color={plan.isPopular ? '#fff' : colors.text} />
                    ) : (
                      <Text style={[
                        styles.subscribeButtonText,
                        { color: colors.text },
                        plan.isPopular && styles.subscribeButtonTextPopular,
                      ]}>
                        Subscribe
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textLight,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  creditInfoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.full,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  creditInfoText: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '500',
  },
  creditDivider: {
    width: 1,
    height: 14,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
  freePlanCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 2,
    borderColor: colors.success,
  },
  freePlanContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  freePlanIconContainer: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.lg,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  freePlanIcon: {
    fontSize: 28,
  },
  freePlanInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  freePlanTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  freePlanSubtitle: {
    fontSize: 13,
    color: colors.textLight,
  },
  freePlanBadge: {
    backgroundColor: colors.success,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
  },
  freePlanBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
  },
  plansGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  planCardWrapper: {
    width: '48%',
    marginBottom: spacing.md,
  },
  planCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    height: 320,
    position: 'relative',
    overflow: 'visible',
    justifyContent: 'space-between',
  },
  planCardPopular: {
    borderWidth: 2.5,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    gap: 4,
    zIndex: 10,
  },
  popularBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.3,
  },
  planIconContainer: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  planIconPopular: {
    backgroundColor: colors.background,
  },
  planName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  planPriceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: spacing.sm,
  },
  planPrice: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
  },
  planPricePeriod: {
    fontSize: 14,
    color: colors.textLight,
    marginLeft: 2,
  },
  creditsbadge: {
    backgroundColor: colors.background,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.md,
    alignSelf: 'flex-start',
    marginBottom: spacing.sm,
  },
  creditsBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.text,
  },
  planFeatures: {
    marginBottom: spacing.md,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
    gap: 6,
  },
  featureText: {
    fontSize: 11,
    color: colors.textLight,
    flex: 1,
    lineHeight: 14,
  },
  subscribeButton: {
    backgroundColor: colors.background,
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  subscribeButtonPopular: {
    backgroundColor: colors.primary,
  },
  subscribeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  subscribeButtonTextPopular: {
    color: '#fff',
  },
  subscribeButtonDisabled: {
    opacity: 0.6,
  },
  loadingContainer: {
    paddingVertical: spacing.xl * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 14,
    color: colors.textLight,
  },
});
