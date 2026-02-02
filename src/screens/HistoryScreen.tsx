import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  RefreshControl,
  Linking,
  Modal,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, borderRadius } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from '../components/Button';
import { api } from '../utils/api';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { Video, ResizeMode } from 'expo-av';

// Ensure documentDirectory is available
const DOCUMENT_DIRECTORY = FileSystem.documentDirectory || FileSystem.cacheDirectory || '';

interface Generation {
  id: number;
  type: 'image' | 'image_video';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  imageFileId: string | null;
  videoFileId: string | null;
  imageFileName: string | null;
  videoFileName: string | null;
  prompt?: string;
  productName?: string;
  creditsUsed: number;
  submittedAt: string;
  completedAt: string | null;
  error: string | null;
  originalImage?: string;
  uniqueFileId?: string;
  userId?: number;
}

export function HistoryScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedGeneration, setSelectedGeneration] = useState<Generation | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const loadGenerations = useCallback(async () => {
    try {
      const response = await api.getGenerations();
      console.log("Generations response:", response);
      setGenerations(response.generations || []);

      // STATIC DATA FOR TESTING - COMMENTED OUT
      // const staticData: Generation[] = [
      //   {
      //     id: 1,
      //     type: 'image_video',
      //     status: 'completed',
      //     imageFileId: '12345',
      //     videoFileId: '67890',
      //     imageFileName: 'product_image.jpg',
      //     videoFileName: '../assets/doglook.mp4',
      //     prompt: 'Professional product photography with lifestyle background',
      //     productName: 'Premium Headphones',
      //     creditsUsed: 2,
      //     submittedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      //     completedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      //     error: null,
      //   },
      //   {
      //     id: 2,
      //     type: 'image',
      //     status: 'completed',
      //     imageFileId: '11111',
      //     videoFileId: null,
      //     imageFileName: 'watch_image.jpg',
      //     videoFileName: null,
      //     prompt: 'Luxury watch on elegant background',
      //     productName: 'Smart Watch',
      //     creditsUsed: 1,
      //     submittedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      //     completedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      //     error: null,
      //   },
      //   {
      //     id: 3,
      //     type: 'image_video',
      //     status: 'processing',
      //     imageFileId: null,
      //     videoFileId: null,
      //     imageFileName: null,
      //     videoFileName: null,
      //     prompt: 'Modern sneaker with dynamic background',
      //     productName: 'Running Shoes',
      //     creditsUsed: 2,
      //     submittedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
      //     completedAt: null,
      //     error: null,
      //   },
      // ];
      // setGenerations(staticData);
    } catch (error) {
      console.error('Failed to load generations:', error);
    } finally {
      setLoading(false);
    }
  }, []);


  useEffect(() => {
    loadGenerations();
  }, [loadGenerations]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadGenerations();
    setRefreshing(false);
  };

  const handleItemPress = (generation: Generation) => {
    setSelectedGeneration(generation);
    setDetailModalVisible(true);
  };

  const handleDownload = async (fileType: 'image' | 'video' = 'image') => {
    const fileId = fileType === 'image' ? selectedGeneration?.imageFileId : selectedGeneration?.videoFileId;
    const fileName = fileType === 'image' ? selectedGeneration?.imageFileName : selectedGeneration?.videoFileName;
    console.log("filetype to download:", fileType);
    if (!fileId) {
      Alert.alert('Error', 'File not available for download');
      return;
    }

    setDownloading(true);
    
    try {
      // Request media library permissions
      const { status } = await MediaLibrary.requestPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant media library permissions to download files');
        setDownloading(false);
        return;
      }

      // const downloadUrl = `https://kygai.co/api/product-generation/${fileId}/download/${fileType}`;
      const downloadUrl = `https://kygai.co/api/download/${fileId}`;
      console.log('Downloading from:', downloadUrl);
      
      // Get file extension and ensure it's added to the filename
      const fileExtension = fileType === 'image' ? 'jpeg' : 'mp4';
      // const fileExtension = fileType === 'image' ? 'png' : 'mp4';
      let finalFileName = fileName || `download_${Date.now()}`;
      
      // Check if filename already has the correct extension, if not add it
      if (!finalFileName.toLowerCase().endsWith(`.${fileExtension}`)) {
        finalFileName = `${finalFileName}.${fileExtension}`;
      }
      
      const fileUri = `${DOCUMENT_DIRECTORY}${finalFileName}`;
      
      // Download the file
      const downloadResumable = FileSystem.createDownloadResumable(
        downloadUrl,
        fileUri,
        {},
        (downloadProgress) => {
          const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
          console.log('Download progress:', (progress * 100).toFixed(0) + '%');
        }
      );
      
      const result = await downloadResumable.downloadAsync();
      
      if (result) {
        console.log('Download completed:', result.uri);
        
        // Save to device gallery/downloads
        const asset = await MediaLibrary.createAssetAsync(result.uri);
        
        if (Platform.OS === 'android') {
          // On Android, save to Downloads folder
          const album = await MediaLibrary.getAlbumAsync('Download');
          if (album == null) {
            await MediaLibrary.createAlbumAsync('Download', asset, false);
          } else {
            await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
          }
          Alert.alert('Success', `${fileType === 'image' ? 'Image' : 'Video'} saved to Downloads folder`);
        } else {
          // On iOS, save to a custom album
          try {
            const albumName = 'KYGAI Downloads';
            const album = await MediaLibrary.getAlbumAsync(albumName);
            if (album == null) {
              await MediaLibrary.createAlbumAsync(albumName, asset, false);
            } else {
              await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
            }
            Alert.alert('Success', `${fileType === 'image' ? 'Image' : 'Video'} saved to ${albumName} album`);
          } catch (albumError) {
            console.log('Album creation/addition failed, file saved to Camera Roll:', albumError);
            Alert.alert('Success', `${fileType === 'image' ? 'Image' : 'Video'} saved to Photos`);
          }
        }
      }
    } catch (error: any) {
      console.error('Download failed:', error);
      Alert.alert('Error', 'Failed to download file: ' + error.message);
    } finally {
      setDownloading(false);
    }
  };

  const handleDelete = async (generation: Generation) => {
    Alert.alert(
      'Delete Creation',
      'Are you sure you want to delete this creation? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await api.deleteGeneration(generation.id);
              setGenerations(prev => prev.filter(g => g.id !== generation.id));
              setDetailModalVisible(false);
              Alert.alert('Success', 'Creation deleted successfully');
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to delete creation');
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return colors.success;
      case 'processing':
      case 'pending':
        return colors.warning;
      case 'failed':
        return colors.error;
      default:
        return colors.textLight;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'processing':
        return 'Processing';
      case 'pending':
        return 'Pending';
      case 'failed':
        return 'Failed';
      default:
        return status;
    }
  };

  const getTypeBadge = (type: 'image' | 'image_video') => {
    return type === 'image' ? 'Images' : 'Images+Video';
  };


  const renderItem = ({ item }: { item: Generation }) => (
    <TouchableOpacity
      style={[styles.generationCard, { backgroundColor: colors.surface }]}
      onPress={() => handleItemPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.generationPreview}>
        {item.imageFileId ? (
          <Image
            source={{ uri: `https://kygai.co/api/file-preview/${item.imageFileId}` }}
            style={styles.previewImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.placeholderPreview, { backgroundColor: colors.background }]}>
            <Ionicons
              name={item.type === 'image' ? 'image-outline' : 'videocam-outline'}
              size={32}
              color={colors.textLight}
            />
          </View>
        )}
      </View>

      <View style={styles.generationInfo}>
        <View style={[styles.typeBadge, { backgroundColor: colors.background }]}>
          <Text style={[styles.typeBadgeText, { color: colors.text }]}>{getTypeBadge(item.type)}</Text>
        </View>
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {getStatusText(item.status)}
          </Text>
        </View>
        <Text style={[styles.dateText, { color: colors.textLight }]}>
          {new Date(item.submittedAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </Text>
      </View>

      {item.status === 'completed' && (
        <TouchableOpacity
          style={styles.downloadButton}
          onPress={(e) => {
            e.stopPropagation();
            handleDownload('image');
          }}
        >
          <Ionicons name="download-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIllustration}>
        <Ionicons name="images-outline" size={80} color={colors.textLight} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>No creations yet</Text>
      <Text style={[styles.emptySubtitle, { color: colors.textLight }]}>
        Start creating amazing content with AI
      </Text>
      <Button
        title="Create Your First Content"
        onPress={() => navigation.navigate('Create' as never)}
        style={styles.emptyButton}
        icon={<Ionicons name="add-circle" size={20} color="#fff" />}
      />
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.title, { color: colors.text }]}>Your Creations</Text>
        <Text style={[styles.subtitle, { color: colors.textLight }]}>View and download your generated content</Text>
      </View>

      <FlatList
        data={generations}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={[styles.listContent, generations.length === 0 && styles.listContentEmpty]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={!loading ? renderEmpty : null}
      />

      {/* Detail Modal */}
      <Modal
        visible={detailModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setDetailModalVisible(false)}
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { backgroundColor: colors.surface }]}>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setDetailModalVisible(false)}
            >
              <Ionicons name="close" size={28} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Creation Details</Text>
            <View style={{ width: 28 }} />
          </View>

          {selectedGeneration && (
            <ScrollView contentContainerStyle={styles.modalContent}
            showsVerticalScrollIndicator={false}>
              {/* Image Preview */}
              <View style={styles.detailPreviewContainer}>
                {selectedGeneration.imageFileId ? (
                  <Image
                    source={{ uri: `https://kygai.co/api/file-preview/${selectedGeneration.imageFileId}` }}
                    style={styles.detailPreview}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={[styles.detailPreviewPlaceholder, { backgroundColor: colors.surface }]}>
                    <Ionicons
                      name={selectedGeneration.type === 'image' ? 'image-outline' : 'videocam-outline'}
                      size={64}
                      color={colors.textLight}
                    />
                    <Text style={[styles.detailPreviewPlaceholderText, { color: colors.textLight }]}>
                      {selectedGeneration.status === 'processing' ? 'Processing...' : 'Preview not available'}
                    </Text>
                  </View>
                )}
              </View>

              {/* Video Preview - Show if type is image_video and video exists */}
              {selectedGeneration.type === 'image_video' && selectedGeneration.videoFileId && (
                <View style={styles.videoPreviewContainer}>
                  <View style={styles.videoHeader}>
                    <Ionicons name="videocam" size={20} color={colors.primary} />
                    <Text style={[styles.videoTitle, { color: colors.text }]}>Video Preview</Text>
                  </View>
                  <View style={styles.videoWrapper}>
                    <Video
                      // source={require('../../assets/doglook.mp4')}
                      source={{ uri: `https://kygai.co/api/file-preview/${selectedGeneration.videoFileId}` }}
                      style={styles.videoPlayer}
                      useNativeControls
                      resizeMode={ResizeMode.CONTAIN}
                      shouldPlay={false}
                      isLooping
                      usePoster={false}
                    />
                  </View>
                </View>
              )}

              {/* Info Card */}
              <View style={[styles.detailCard, { backgroundColor: colors.surface }]}>
                <View style={styles.detailRow}>
                  <Ionicons name="pricetag-outline" size={20} color={colors.textLight} />
                  <Text style={[styles.detailLabel, { color: colors.textLight }]}>Type</Text>
                  <View style={[styles.detailTypeBadge, { backgroundColor: colors.background }]}>
                    <Text style={[styles.detailTypeBadgeText, { color: colors.text }]}>{getTypeBadge(selectedGeneration.type)}</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <Ionicons name="calendar-outline" size={20} color={colors.textLight} />
                  <Text style={[styles.detailLabel, { color: colors.textLight }]}>Created</Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>
                    {new Date(selectedGeneration.submittedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>

                {selectedGeneration.completedAt && (
                  <View style={styles.detailRow}>
                    <Ionicons name="checkmark-done-outline" size={20} color={colors.textLight} />
                    <Text style={[styles.detailLabel, { color: colors.textLight }]}>Completed</Text>
                    <Text style={[styles.detailValue, { color: colors.text }]}>
                      {new Date(selectedGeneration.completedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>
                )}

                <View style={styles.detailRow}>
                  <Ionicons name="diamond-outline" size={20} color={colors.textLight} />
                  <Text style={[styles.detailLabel, { color: colors.textLight }]}>Credits Used</Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{selectedGeneration.creditsUsed} credits</Text>
                </View>

                <View style={styles.detailRow}>
                  <Ionicons name="checkmark-circle-outline" size={20} color={colors.textLight} />
                  <Text style={[styles.detailLabel, { color: colors.textLight }]}>Status</Text>
                  <View style={styles.detailStatusBadge}>
                    <View style={[styles.statusDot, { backgroundColor: getStatusColor(selectedGeneration.status) }]} />
                    <Text style={[styles.detailStatusText, { color: getStatusColor(selectedGeneration.status) }]}>
                      {getStatusText(selectedGeneration.status)}
                    </Text>
                  </View>
                </View>

                {selectedGeneration.prompt && (
                  <View style={[styles.detailRow, styles.detailPromptRow]}>
                    <Ionicons name="text-outline" size={20} color={colors.textLight} />
                    <Text style={[styles.detailLabel, { color: colors.textLight }]}>Prompt</Text>
                    <Text style={[styles.detailPromptValue, { color: colors.text }]}>{selectedGeneration.prompt}</Text>
                  </View>
                )}
              </View>

              {/* Action Buttons */}
              <View style={styles.detailActions}>
                {selectedGeneration.status === 'completed' && (
                  <>
                    <Button
                      title={downloading ? 'Downloading...' : 'Download Image'}
                      onPress={() => handleDownload('image')}
                      loading={downloading}
                      icon={<Ionicons name="download" size={20} color="#fff" />}
                      style={styles.detailActionButton}
                    />
                    {selectedGeneration.type === 'image_video' && selectedGeneration.videoFileId && (
                      <Button
                        title={downloading ? 'Downloading...' : 'Download Video'}
                        onPress={() => handleDownload('video')}
                        loading={downloading}
                        icon={<Ionicons name="videocam" size={20} color="#fff" />}
                        style={styles.detailActionButton}
                      />
                    )}
                  </>
                )}
                <Button
                  title={deleting ? 'Deleting...' : 'Delete Creation'}
                  variant="outline"
                  onPress={() => handleDelete(selectedGeneration)}
                  loading={deleting}
                  icon={<Ionicons name="trash-outline" size={20} color={colors.error} />}
                  style={styles.deleteActionButton}
                  textStyle={{ color: colors.error }}
                />
              </View>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textLight,
  },
  listContent: {
    padding: spacing.lg,
    paddingTop: spacing.md,
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  generationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  generationPreview: {
    width: 70,
    height: 70,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  placeholderPreview: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  generationInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  typeBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
    marginBottom: spacing.xs,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '500',
  },
  dateText: {
    fontSize: 12,
    color: colors.textLight,
  },
  downloadButton: {
    padding: spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  emptyIllustration: {
    width: 120,
    height: 120,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    fontSize: 16,
    color: colors.textLight,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  emptyButton: {
    paddingHorizontal: spacing.xl,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalCloseButton: {
    padding: spacing.xs,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  modalContent: {
    padding: spacing.lg,
  },
  detailPreviewContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    marginBottom: spacing.lg,
  },
  detailPreview: {
    width: "100%",
    height: "100%",
  },
  detailPreviewPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailPreviewPlaceholderText: {
    fontSize: 14,
    color: colors.textLight,
    marginTop: spacing.sm,
  },
  videoPreviewContainer: {
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  videoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  videoWrapper: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  videoPlayer: {
    width: '100%',
    height: '100%',
  },
  detailCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detailPromptRow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    borderBottomWidth: 0,
  },
  detailLabel: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    marginLeft: spacing.sm,
  },
  detailValue: {
    fontSize: 14,
    color: colors.textLight,
    fontWeight: '500',
  },
  detailTypeBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
  },
  detailTypeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  detailStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailStatusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  detailPromptValue: {
    fontSize: 14,
    color: colors.textLight,
    marginTop: spacing.xs,
    lineHeight: 20,
  },
  detailActions: {
    gap: spacing.md,
  },
  detailActionButton: {
    width: '100%',
  },
  deleteActionButton: {
    borderColor: colors.error,
  },
});
