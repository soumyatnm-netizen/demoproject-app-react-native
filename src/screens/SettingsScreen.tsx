import { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { spacing, borderRadius } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from '../components/Button';
import { useAuth } from '../hooks/useAuth';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect } from "react";


export function SettingsScreen({ navigation }: { navigation: any }) {
  const { colors } = useTheme();
  const [supportVisible, setSupportVisible] = useState(false);


  const { user, logout, deleteAccount } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const insets = useSafeAreaInsets();
  const [deletingAccount, setDeletingAccount] = useState(false);
  // const [name, setName] = useState("");

  const handleLogout = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              navigation.reset({
                index: 0,
                routes: [{ name: 'Auth' }],
              });
            } catch (error) {
              Alert.alert('Error', 'Failed to sign out. Please try again.');
            }
          },
        },
      ]
    );
  };
  useEffect(() => {
    if (user?.username) {
      setName(user.username);
    }
  }, [user]);
  useEffect(() => {
    if (user?.email) {
      setEmail(user.email);
    }
  }, [user]);
  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action cannot be undone. All your data, credits, and generations will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: async () => {
            Alert.alert(
              'Final Confirmation',
              'Are you absolutely sure? This cannot be undone.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'I understand, delete my account',
                  style: 'destructive',
                  onPress: async () => {
                    setDeletingAccount(true);
                    try {
                      const result = await deleteAccount();
                      setDeletingAccount(false);

                      if (result.success) {
                        Alert.alert(
                          'Account Deleted',
                          'Your account has been permanently deleted.',
                          [
                            {
                              text: 'OK',
                              onPress: () => {
                                navigation.reset({
                                  index: 0,
                                  routes: [{ name: 'Auth' }],
                                });
                              },
                            },
                          ],
                          { cancelable: false }
                        );
                      } else {
                        Alert.alert('Error', result.error || 'Failed to delete account');
                      }
                    } catch (error: any) {
                      setDeletingAccount(false);
                      Alert.alert('Error', error.message || 'Failed to delete account');
                    }
                  },
                },
              ]
            );
          },
        },
      ]
    );
  };
  const openLink = (url: string) => {
    Linking.openURL(url);
  };
  const submitTicket = async () => {
    try {
      setLoading(true);

      const response = await fetch(
          "https://kygai.co/api/support-tickets",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name,
              email,
              subject,
              message
            }),
          }
      );

      const data = await response.json();

      console.log("Response:", data);

      if (response.ok) {
        Alert.alert("Success", "Ticket submitted successfully");


        setSubject("");
        setMessage("");

        setSupportVisible(false);
      } else {
        alert("Something went wrong ❌");
      }
    } catch (error) {
      console.log(error);
      alert("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/*<Text style={styles.emoji}>⚙️</Text>*/}
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
        <Text style={[styles.sectionTitle, { color: colors.textLight }]}>Profile</Text>
        <View style={styles.Topcontainer}>

          <View style={[styles.Topcard, { backgroundColor: colors.surface }]}>
            {/* Avatar Circle */}
            <View style={styles.avatarContainer}>
              {/*<Text style={styles.avatarText}>V</Text>*/
                <Text style={styles.avatarText}>
                  {user?.username?.charAt(0)}
                </Text>
              }
            </View>

            {/* User Info */}
            <Text style={[styles.userName, { color: colors.text }]}>{user?.username}</Text>
            <Text style={[styles.userEmail, { color: colors.textLight }]}>{user?.email}</Text>

            {/* Badges Row */}
            <View style={styles.badgeContainer}>
              <View style={[styles.badge, { backgroundColor: colors.background, borderColor: colors.border }]}>
                <Text style={[styles.badgeText, { color: colors.text }]}>
                  {user?.stripeSubscriptionId ? 'Premium' : 'Free'}
                </Text>
              </View>

              <View style={[styles.badge, { backgroundColor: colors.background, borderColor: colors.border }]}>
                <Text style={[styles.badgeText, { color: colors.text }]}>⚡ {user?.credits} credits</Text>
              </View>
            </View>
          </View>

          {/*<StatusBar style="auto" />*/}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textLight }]}>Account</Text>
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            <TouchableOpacity 
              style={[styles.infoRow, { borderBottomColor: colors.border }]}
              onPress={() => navigation.navigate('EditProfile')}
            >
              <Ionicons name="person-outline" size={20} color={colors.textLight} />
              <Text style={[styles.infoLabel, { color: colors.text }]}>Edit Profile</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textLight} style={{ marginLeft: 'auto' }} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.infoRow, { borderBottomColor: colors.border }]}
              onPress={() => navigation.navigate('ChangePassword')}
            >
              <Ionicons name="lock-closed-outline" size={20} color={colors.textLight} />
              <Text style={[styles.infoLabel, { color: colors.text }]}>Change Password</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textLight} style={{ marginLeft: 'auto' }} />
            </TouchableOpacity>
            <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
              <Ionicons name="notifications-outline" size={20} color={colors.textLight} />
              <Text style={[styles.infoLabel, { color: colors.text }]}>Notifications</Text>
              {/*<Text style={styles.infoValue}>*/}
              {/*  {user?.stripeSubscriptionId ? 'Premium' : 'Free'}*/}
              {/*</Text>*/}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textLight }]}>SUBSCRIPTION</Text>
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            <TouchableOpacity
              style={[styles.linkRow, { borderBottomColor: colors.border }]}
            // onPress={() => openLink('https://kygai-by-circlesapp.replit.app/privacy')}
            >
              <Ionicons name="card-outline" size={20} color={colors.textLight} />
              <Text style={[styles.linkText, { color: colors.text }]}>Current Plan</Text>
              <Text style={[styles.infoValue, { color: colors.textLight }]}>
                {user?.stripeSubscriptionId ? 'Premium' : 'Free'}
              </Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textLight} />

            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.linkRow, { borderBottomColor: colors.border }]}
            // onPress={() => openLink('https://kygai-by-circlesapp.replit.app/terms')}
            >
              <Ionicons name="settings-outline" size={20} color={colors.textLight} />
              <Text style={[styles.linkText, { color: colors.text }]}>Manage Subscription</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.linkRow, { borderBottomColor: colors.border }]}
            // onPress={() => openLink('https://kygai-by-circlesapp.replit.app/terms')}
            >
              <Ionicons name="pricetag-outline" size={20} color={colors.textLight} />
              <Text style={[styles.linkText, { color: colors.text }]}>Purchase Credits</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textLight }]}>Support</Text>
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            <TouchableOpacity
              style={[styles.linkRow, { borderBottomColor: colors.border }]}
              onPress={() => openLink('mailto:support@circlesapp.com')}
            >
              <Ionicons name="help-circle-outline" size={20} color={colors.textLight} />
              <Text style={[styles.linkText, { color: colors.text }]}>Help & FAQt</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
            </TouchableOpacity>

              {/*<TouchableOpacity style={[styles.linkRow, { borderBottomColor: colors.border }]} onPress={() => setSupportVisible(true)}>*/}

              {/*<Ionicons name="mail-outline" size={20} color={colors.textLight} />*/}

              {/*  <Text style={[styles.linkText, { color: colors.text }]}>Contact Support</Text>*/}

              {/*  <Ionicons name="chevron-forward" size={20} color={colors.textLight} />*/}

              {/*</TouchableOpacity>*/}
              {/*<TouchableOpacity*/}
              {/*    style={[styles.linkRow, { borderBottomColor: colors.border }]}*/}
              {/*     onPress={() => setSupportVisible(true)}*/}
              {/*>*/}
              {/*  <Ionicons name="settings-outline" size={20} color={colors.textLight} />*/}
              {/*  <Text style={[styles.linkText, { color: colors.text }]}>Contact Support</Text>*/}
              {/*  <Ionicons name="chevron-forward" size={20} color={colors.textLight} />*/}
              {/*</TouchableOpacity>*/}
            <TouchableOpacity
                style={[styles.linkRow, { borderBottomColor: colors.border }]}
                onPress={() => setSupportVisible(true)}
            >
              <Ionicons name="settings-outline" size={20} color={colors.textLight} />
              <Text style={[styles.linkText, { color: colors.text }]}>Contact Support</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
            </TouchableOpacity>
              <Modal
                  visible={supportVisible}
                  animationType="slide"
                  transparent={true}
              >
                {/*<View style={styles.modalOverlay}>*/}
                <View style={[styles.modalOverlay, {  }]} >

                {/*<View style={styles.modalContainer}>*/}
                  <View style={[styles.modalContainer, { backgroundColor: colors.background }]} >

                  <Text style={[styles.title, { color: colors.text }]}>
                      Contact Support
                    </Text>

                    <TextInput
                        placeholder="enter Name"
                        value={name}
                        onChangeText={setName}
                        placeholderTextColor={colors.border}
                        style={[styles.input, {
                          borderColor: colors.border,
                          color: colors.text,
                          backgroundColor: colors.background
                        }]}
                    />

                    {/*<TextInput*/}
                    {/*    placeholder="Email"*/}
                    {/*    placeholderTextColor={colors.border}*/}
                    {/*    style={[styles.input, {*/}
                    {/*      borderColor: colors.border,*/}
                    {/*      color: colors.text,*/}
                    {/*      backgroundColor: colors.background*/}
                    {/*    }]}*/}
                    {/*/>*/}
                    <TextInput
                        placeholder="Email"
                        value={email}
                        onChangeText={setEmail}
                        placeholderTextColor={colors.border}
                        style={[styles.input, {
                          borderColor: colors.border,
                          color: colors.text,
                          backgroundColor: colors.background
                        }]}
                    />
                    <TextInput
                        placeholder="Subject"
                        value={subject}
                        onChangeText={setSubject}
                        placeholderTextColor={colors.border}
                        style={[styles.input, {
                          borderColor: colors.border,
                          color: colors.text,
                          backgroundColor: colors.background
                        }]}
                    />



                    <TextInput
                        placeholder="Please describe your issue..."
                        value={message}
                        onChangeText={setMessage}
                        multiline
                        placeholderTextColor={colors.border}
                        style={[styles.input, {
                          height: 100,
                          borderColor: colors.border,
                          color: colors.text,
                          backgroundColor: colors.background
                        }]}
                    />

                    <View style={styles.buttonRow}>
                      <TouchableOpacity onPress={() => setSupportVisible(false)}>
                        <Text style={styles.cancel}>Cancel</Text>
                      </TouchableOpacity>

                      {/*<TouchableOpacity style={styles.submitBtn}>*/}
                      {/*  <Text style={styles.submitText}>Submit Ticket</Text>*/}
                      {/*</TouchableOpacity>*/}
                      <TouchableOpacity
                          style={styles.submitBtn}
                          onPress={submitTicket}
                      >
                        <Text style={styles.submitText}>
                          {loading ? "Submitting..." : "Submit Ticket"}
                        </Text>
                      </TouchableOpacity>

                    </View>

                  </View>
                </View>
              </Modal>

            <TouchableOpacity
              style={[styles.linkRow, { borderBottomColor: colors.border }]}
              onPress={() => openLink('mailto:support@circlesapp.com')}
            >
              <Ionicons name="chatbox-ellipses-outline" size={20} color={colors.textLight} />
              <Text style={[styles.linkText, { color: colors.text }]}>Submit Feedback</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textLight }]}>LEGAL</Text>
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            <TouchableOpacity
              style={[styles.linkRow, { borderBottomColor: colors.border }]}
              onPress={() => openLink('https://kygai.co/privacy')}
            >
              <Ionicons name="document-text-outline" size={20} color={colors.textLight} />
              <Text style={[styles.linkText, { color: colors.text }]}>Privacy Policy</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.linkRow, { borderBottomColor: colors.border }]}
              onPress={() => openLink('https://kygai.co/terms')}
            >
              <Ionicons name="file-tray-outline" size={20} color={colors.textLight} />
              <Text style={[styles.linkText, { color: colors.text }]}>Terms of Service</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
            </TouchableOpacity>


          </View>
        </View>
        <View style={styles.section}>
          <Button
            title="Sign Out"
            variant="outline"
            onPress={handleLogout}
            style={styles.logoutButton}
            textStyle={{ ...styles.deleteButtonText, color: colors.text }}
          />

        </View>

        <View style={styles.dangerSection}>
          <Text style={[styles.dangerTitle, { color: colors.error }]}>Danger Zone</Text>
          <Text style={[styles.dangerDescription, { color: colors.textLight }]}>
            Once you delete your account, there is no going back. Please be certain.
          </Text>
          <Button
            title={deletingAccount ? 'Deleting...' : 'Delete Account'}
            variant="outline"
            onPress={handleDeleteAccount}
            loading={deletingAccount}
            style={{ ...styles.deleteButton, borderColor: colors.error }}
            textStyle={{ ...styles.deleteButtonText, color: colors.error }}
          />
        </View>

        <Text style={[styles.version, { color: colors.textLight }]}>KYGAI v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: 'red'
  },
  content: {
    padding: spacing.lg,
  },
  emoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  section: {
    marginBottom: spacing.lg,
    paddingTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  deleteButton: {
    // marginTop: spacing.xl,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
  },
  infoLabel: {
    flex: 1,
    fontSize: 16,
    marginLeft: spacing.md,
  },
  infoValue: {
    fontSize: 16,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
  },
  linkText: {
    flex: 1,
    fontSize: 16,
    marginLeft: spacing.md,
  },
  logoutButton: {
    // borderColor: Colors.light,
  },
  dangerSection: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  dangerTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  dangerDescription: {
    fontSize: 14,
    marginBottom: spacing.md,
  },
  deleteButtonText: {
    // color will be set dynamically
  },
  version: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  Topcontainer: {
    alignItems: 'center',
  },
  Topcard: {
    width: '100%',
    borderRadius: 25,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    gap: 4
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6347A6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6
  },
  badge: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalContainer: {
    width: "90%",
    // backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
  },

  // title: {
  //   fontSize: 22,
  //   fontWeight: "bold",
  //   marginBottom: 15,
  // },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },

  cancel: {
    fontSize: 16,
    color: "gray",
  },

  submitBtn: {
    backgroundColor: "#4b2e83",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },

  submitText: {
    color: "#fff",
    fontWeight: "bold",
  },
});

