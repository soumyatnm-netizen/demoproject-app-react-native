import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { colors as staticColors, spacing, borderRadius } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useAuth } from '../hooks/useAuth';
import { SafeAreaView } from 'react-native-safe-area-context';

type AuthMode = 'login' | 'register';

export function AuthScreen({ navigation }: { navigation: any }) {
  const { colors } = useTheme();
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const { login, register, user } = useAuth();

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (mode === 'register' && password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setLoading(true);

    if (mode === 'login') {
      const result = await login(email, password);
      console.log("Result from login :--", result);
      if (result.success) {
        // Check if user needs onboarding
        const targetRoute = result.user && !result.user.hasCompletedOnboarding ? 'Onboarding' : 'Main';
        navigation.reset({
          index: 0,
          routes: [{ name: targetRoute }],
        });
      } else {
        Alert.alert('Error', result.error || 'Failed to sign in');
      }
    } else {
      const result = await register(email, password);
      if (result.success && result.requiresVerification) {
        setVerificationSent(true);
      } else if (result.success) {
        // Check if user needs onboarding
        const targetRoute = result.user && !result.user.hasCompletedOnboarding ? 'Onboarding' : 'Main';
        navigation.reset({
          index: 0,
          routes: [{ name: targetRoute }],
        });
      } else {
        Alert.alert('Error', result.error || 'Failed to create account');
      }
    }

    setLoading(false);
  };



  if (verificationSent) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.content}>
          <Text style={styles.emoji}>📧</Text>
          <Text style={styles.title}>Check Your Email</Text>
          <Text style={styles.subtitle}>
            We've sent a verification link to
          </Text>
          <Text style={styles.emailText}>{email}</Text>
          <View style={styles.card}>
            <Button
              title="Resend Verification Email"
              variant="primary"
              onPress={() => {}}
            />
            <Button
              title="Back to Sign In"
              variant="outline"
              onPress={() => {
                setVerificationSent(false);
                setMode('login');
              }}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <Text style={styles.emoji}>
              {mode === 'login' ? '✨' : '🎨'}
            </Text>
            <Text style={[styles.title, { color: colors.text }]}>
              {mode === 'login' ? 'Welcome Back' : 'Join KYGAI'}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textLight }]}>
              {mode === 'login'
                ? 'Sign in to continue creating amazing content'
                : 'Start creating professional product content today'}
            </Text>

            <View style={[styles.card, { backgroundColor: colors.surface }]}>
              <View style={[styles.tabContainer, { backgroundColor: colors.background }]}>
                <TouchableOpacity
                  style={[
                    styles.tab,
                    mode === 'login' && [styles.tabActive, { backgroundColor: colors.primary }]
                  ]}
                  onPress={() => setMode('login')}
                >
                  <Text style={[
                    styles.tabText,
                    { color: colors.textLight },
                    mode === 'login' && styles.tabTextActive
                  ]}>
                    Sign In
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.tab,
                    mode === 'register' && [styles.tabActive, { backgroundColor: colors.primary }]
                  ]}
                  onPress={() => setMode('register')}
                >
                  <Text style={[
                    styles.tabText,
                    { color: colors.textLight },
                    mode === 'register' && styles.tabTextActive
                  ]}>
                    Create Account
                  </Text>
                </TouchableOpacity>
              </View>

              <Input
                label="Email"
                placeholder="you@example.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />

              <Input
                label="Password"
                placeholder={mode === 'login' ? 'Enter your password' : 'Create a password'}
                value={password}
                onChangeText={setPassword}
                isPassword
              />

              {mode === 'register' && (
                <Input
                  label="Confirm Password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  isPassword
                />
              )}

              <Button
                title={mode === 'login' ? 'Sign In' : 'Create Account'}
                onPress={handleSubmit}
                loading={loading}
                style={styles.submitButton}
              />

              <Text style={[styles.termsText, { color: colors.textLight }]}>
                By continuing, you agree to our Terms of Service and Privacy Policy
              </Text>
            </View>

            <View style={[styles.freeOffer, { backgroundColor: colors.surface }]}>
              <Text style={styles.freeOfferEmoji}>🎁</Text>
              <Text style={[styles.freeOfferText, { color: colors.text }]}>
                1 free image daily, no credit card needed
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: staticColors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: staticColors.text,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: staticColors.textLight,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  emailText: {
    fontSize: 16,
    fontWeight: '600',
    color: staticColors.primary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  card: {
    backgroundColor: staticColors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    gap: spacing.md,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: staticColors.background,
    borderRadius: borderRadius.lg,
    padding: spacing.xs,
    marginBottom: spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: staticColors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: staticColors.textLight,
  },
  tabTextActive: {
    color: '#fff',
  },
  submitButton: {
    marginTop: spacing.sm,
  },
  termsText: {
    fontSize: 12,
    color: staticColors.textLight,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  freeOffer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: staticColors.surface,
    borderRadius: borderRadius.full,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  freeOfferEmoji: {
    fontSize: 18,
    marginRight: spacing.sm,
  },
  freeOfferText: {
    fontSize: 14,
    color: staticColors.text,
  },
});
