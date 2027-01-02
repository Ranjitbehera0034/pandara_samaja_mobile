// src/screens/feed/FeedScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ActivityIndicator, Alert, TouchableOpacity, RefreshControl } from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { Megaphone, Bell } from 'lucide-react-native';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { Post, Story, Poll, MediaItem } from '../../types';
import CreatePost from '../../components/feed/CreatePost';
import StoryRing from '../../components/feed/StoryRing';
import StoryViewer from '../../components/feed/StoryViewer';
import PostCard from '../../components/feed/PostCard';
import GlobalSearch from '../../components/common/GlobalSearch';
import SkeletonBox from '../../components/common/SkeletonBox';
import EmptyState from '../../components/common/EmptyState';
import { useSocket } from '../../hooks/useSocket';
import * as feedApi from '../../api/feed';
import * as notificationsApi from '../../api/notifications';
import { mapPost, mapAnnouncement } from '../../utils/feedUtils';
import { compressImage } from '../../utils/imageCompression';
import { compressVideo } from '../../utils/videoCompression';
import { deleteTempFile } from '../../utils/tempFiles';
import { useTheme } from '../../theme/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import DailyWelcome from '../../components/feed/DailyWelcome';
import HomeServices from '../../components/feed/HomeServices';
import { mergeHomeFeed } from '../../utils/homeFeed';

// Feed skeleton list loader
function FeedSkeleton({ colors, spacing, radius }: { colors: ReturnType<typeof useTheme>['colors']; spacing: ReturnType<typeof useTheme>['spacing']; radius: ReturnType<typeof useTheme>['radius'] }) {
  return (
    <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.lg }}>
      {[1, 2, 3].map(i => (
        <View key={i} style={{ backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md, borderWidth: 1, borderColor: colors.border }}>
          <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
            <SkeletonBox width={40} height={40} borderRadius={20} />
            <View style={{ gap: spacing.xs, flex: 1 }}>
              <SkeletonBox width="65%" height={12} />
              <SkeletonBox width="45%" height={10} />
            </View>
          </View>
          <SkeletonBox width="100%" height={12} />
          <SkeletonBox width="85%" height={12} />
          <SkeletonBox width="100%" height={160} borderRadius={radius.md} />
          <View style={{ flexDirection: 'row', gap: spacing.lg, marginTop: spacing.xs }}>
            <SkeletonBox width={60} height={28} borderRadius={14} />
            <SkeletonBox width={60} height={28} borderRadius={14} />
          </View>
        </View>
      ))}
    </View>
  );
}

export default function FeedScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { member } = useAuth();
  const insets = useSafeAreaInsets();
  const { colors, spacing, radius, typography, occasion: festival } = useTheme();
  const { t, lang } = useLanguage();
  const od = lang === 'od';
  const accent = colors.accent;
  const [posts, setPosts] = useState<Post[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const POSTS_PAGE_SIZE = 20;
  const [postsPage, setPostsPage] = useState(1);
  const [hasMorePosts, setHasMorePosts] = useState(false);
  const [partialLoad, setPartialLoad] = useState(false);
  const [loadingMorePosts, setLoadingMorePosts] = useState(false);
  
  // Story viewer state
  const [selectedStoryAuthor, setSelectedStoryAuthor] = useState<string | null>(null);
  const [showStoryViewer, setShowStoryViewer] = useState(false);

  // ── Fetch all feed data ──
  const loadFeedData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      // Fetch posts, announcements, stories in parallel
      const [postsRes, anncRes, storiesRes] = await Promise.allSettled([
        feedApi.fetchFeedPosts(1, POSTS_PAGE_SIZE),
        feedApi.fetchAnnouncements(),
        feedApi.fetchStories()
      ]);

      const fresh: Post[] | null = postsRes.status === 'fulfilled' && postsRes.value?.success &&
        Array.isArray(postsRes.value.posts) ? postsRes.value.posts.map(mapPost) : null;
      const notices: Post[] | null = anncRes.status === 'fulfilled' && anncRes.value?.success &&
        Array.isArray(anncRes.value.posts) ? anncRes.value.posts.map(mapAnnouncement) : null;
      const storyData: Story[] | null = storiesRes.status === 'fulfilled' && storiesRes.value?.success &&
        Array.isArray(storiesRes.value.stories) ? storiesRes.value.stories : null;
      setPartialLoad(!fresh || !notices || !storyData);
      setPosts(previous => mergeHomeFeed(previous, fresh, notices));
      if (storyData) setStories(storyData);
      if (fresh) {
        setPostsPage(1);
        setHasMorePosts(fresh.length >= POSTS_PAGE_SIZE);
      }
    } catch (e) {
      console.error('[FEED] Failed to load feed data:', e);
      setPartialLoad(true);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Older posts, appended past whatever announcements/stories loaded up
  // front — announcements are a small, unpaginated set already fully
  // loaded, so only posts need a "next page" concept.
  const loadMorePosts = useCallback(async () => {
    if (loadingMorePosts || !hasMorePosts || isRefreshing || isLoading) return;
    setLoadingMorePosts(true);
    try {
      const nextPage = postsPage + 1;
      const data = await feedApi.fetchFeedPosts(nextPage, POSTS_PAGE_SIZE);
      if (data.success) {
        const nextPosts: Post[] = data.posts.map(mapPost);
        setPosts(prev => [...prev, ...nextPosts]);
        setPostsPage(nextPage);
        setHasMorePosts(nextPosts.length >= POSTS_PAGE_SIZE);
      }
    } catch (e) {
      console.error('[FEED] Failed to load more posts:', e);
    } finally {
      setLoadingMorePosts(false);
    }
  }, [loadingMorePosts, hasMorePosts, postsPage, isRefreshing, isLoading]);

  useEffect(() => {
    loadFeedData();
  }, [loadFeedData]);

  // Content shared into the app via the OS share sheet (see App.tsx's
  // ShareIntentProvider handler) lands here as a route param — consume it
  // once and clear it immediately so it doesn't re-trigger on remount/
  // re-focus.
  const [sharedText, setSharedText] = useState<string | undefined>(undefined);
  useEffect(() => {
    const incoming = route.params?.sharedText;
    if (incoming) {
      setSharedText(incoming);
      navigation.setParams({ sharedText: undefined });
    }
  }, [route.params?.sharedText]);

  useFocusEffect(useCallback(() => {
    let active = true;
    notificationsApi.fetchUnreadCount()
      .then(res => { if (active && res.success) setUnreadCount(res.count); })
      .catch(e => console.error('[NOTIFICATIONS] Failed to load unread count:', e));
    return () => { active = false; };
  }, []));

  // ── Socket realtime event handlers ──
  useSocket({
    onNewPost: (rawPost) => {
      const mapped = mapPost(rawPost);
      setPosts(prev => [mapped, ...prev]);
    },
    onLikeUpdated: ({ postId, likes }) => {
      setPosts(prev =>
        prev.map(p =>
          p.id === postId
            ? { ...p, likes, reactions: { ...p.reactions, like: likes } }
            : p
        )
      );
    },
    onNewComment: ({ postId }) => {
      setPosts(prev =>
        prev.map(p =>
          p.id === postId
            ? { ...p, commentsCount: (p.commentsCount ?? 0) + 1 }
            : p
        )
      );
    },
    onNotificationCount: ({ count }) => {
      setUnreadCount(count);
    }
  });

  // ── Post actions ──
  // PostCard shows its own optimistic "liked" state immediately on tap, but
  // that's component-local — if the card remounts later (recycled by the
  // FlatList's virtualization, or the screen unmounting/remounting on
  // navigation), it re-derives from this `posts` array. Previously nothing
  // here ever wrote the like back into `posts`, so a like from earlier in
  // the session could silently "vanish" back to whatever was last fetched
  // from the server — apply the toggle's own authoritative response
  // (liked, likes_count) so that baseline is always correct.
  const handleLikePost = useCallback(async (id: string) => {
    try {
      const data = await feedApi.likePost(id);
      if (data.success) {
        setPosts(prev =>
          prev.map(p =>
            p.id === id
              ? { ...p, isLiked: data.liked, likes: data.likes_count, reactions: { ...p.reactions, like: data.likes_count } }
              : p
          )
        );
      }
    } catch (e) {
      console.error('[LIKE] Error:', e);
    }
  }, []);

  const handleCommentPost = useCallback(async (id: string, text: string) => {
    try {
      await feedApi.addComment(id, text);
      setPosts(prev =>
        prev.map(p =>
          p.id === id ? { ...p, commentsCount: (p.commentsCount ?? 0) + 1 } : p
        )
      );
    } catch (e) {
      console.error('[COMMENT] Error:', e);
      Alert.alert(t('common', 'errorTitle'), t('feed', 'commentError'));
    }
  }, []);

  const handleReplyPost = useCallback(async (postId: string, parentCommentId: string, text: string) => {
    try {
      await feedApi.addComment(postId, text, parentCommentId);
    } catch (e) {
      console.error('[REPLY] Error:', e);
      Alert.alert(t('common', 'errorTitle'), t('feed', 'replyError'));
    }
  }, []);

  const handleLikeComment = useCallback(async (postId: string, commentId: string) => {
    try {
      await feedApi.likeComment(commentId);
    } catch (e) {
      console.error('[LIKE_COMMENT] Error:', e);
    }
  }, []);

  const handleCreatePost = useCallback(async (content: string, media?: MediaItem[], files?: any[], poll?: Poll, location?: string, tempFilesToClean?: string[]) => {
    try {
      const formData = new FormData();
      formData.append('text', content);
      if (location) formData.append('location', location);
      if (poll) formData.append('poll', JSON.stringify(poll));

      if (files && files.length > 0) {
        files.forEach((file) => {
          // @ts-ignore
          formData.append('images', file);
        });
      }

      const res = await feedApi.createPost(formData);
      if (res.success) {
        const mapped = mapPost(res.post);
        setPosts(prev => [mapped, ...prev]);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (e: any) {
      console.error('[CREATE_POST] Error:', e);
      Alert.alert(t('common', 'errorTitle'), e.message || t('feed', 'postError'));
    } finally {
      tempFilesToClean?.forEach(deleteTempFile);
    }
  }, []);

  const handleDeletePost = useCallback(async (id: string) => {
    try {
      const res = await feedApi.deletePost(id);
      if (res.success) {
        setPosts(prev => prev.filter(p => p.id !== id));
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (e) {
      console.error('[DELETE_POST] Error:', e);
      Alert.alert(t('common', 'errorTitle'), t('feed', 'deleteError'));
    }
  }, []);

  const handleEditPost = useCallback(async (id: string, text: string) => {
    try {
      const res = await feedApi.editPost(id, text);
      if (res.success) {
        setPosts(prev => prev.map(p => p.id === id ? { ...p, content: text } : p));
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (e) {
      console.error('[EDIT_POST] Error:', e);
      Alert.alert(t('common', 'errorTitle'), t('feed', 'editError'));
    }
  }, []);

  const handleReportPost = useCallback(async (id: string, reason: string) => {
    try {
      const res = await feedApi.reportPost(id, reason);
      if (res.success) {
        Alert.alert(t('feed', 'reportSuccessTitle'), t('feed', 'reportSuccessMessage'));
      }
    } catch (e) {
      console.error('[REPORT_POST] Error:', e);
      Alert.alert(t('common', 'errorTitle'), t('feed', 'reportError'));
    }
  }, []);

  const handlePollVote = useCallback(async (postId: string, optionId: string) => {
    try {
      await feedApi.sharePost(postId); // Share endpoint used as vote submitter
      // Update local poll vote count
      setPosts(prev =>
        prev.map(p => {
          if (p.id === postId && p.poll) {
            const updatedOpts = p.poll.options.map(o =>
              o.id === optionId ? { ...o, votes: o.votes + 1 } : o
            );
            return {
              ...p,
              poll: {
                ...p.poll,
                options: updatedOpts,
                totalVotes: p.poll.totalVotes + 1,
                myVote: optionId,
              },
            };
          }
          return p;
        })
      );
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      console.error('[VOTE] Error:', e);
    }
  }, []);

  // ── Story actions ──
  const handleAddStory = useCallback(async (mediaUri: string, mediaType: 'image' | 'video') => {
    let uploadUri = mediaUri;
    try {
      // Story media comes straight from the camera/library uncompressed
      // (often several MB) — downscale/compress before upload so stories
      // load quickly and cheaply for everyone viewing them.
      uploadUri = mediaType === 'image' ? await compressImage(mediaUri) : await compressVideo(mediaUri);

      const formData = new FormData();
      const uriParts = uploadUri.split('/');
      const fileName = uriParts[uriParts.length - 1];
      const fileType = mediaType === 'video' ? 'video/mp4' : 'image/jpeg';
      
      // @ts-ignore
      formData.append('media', {
        uri: uploadUri,
        name: fileName,
        type: fileType,
      });
      formData.append('mediaType', mediaType);

      const res = await feedApi.createStory(formData);
      if (res.success) {
        Alert.alert(t('common', 'successTitle'), t('feed', 'storySuccessMessage'));
        loadFeedData();
      }
    } catch (e) {
      console.error('[ADD_STORY] Error:', e);
      Alert.alert(t('common', 'errorTitle'), t('feed', 'storyError'));
    } finally {
      // Only delete the compressed copy — never the original if
      // compression fell back to returning it unchanged.
      if (uploadUri !== mediaUri) deleteTempFile(uploadUri);
    }
  }, [loadFeedData]);

  const handleViewStory = useCallback((authorId: string) => {
    setSelectedStoryAuthor(authorId);
    setShowStoryViewer(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const selectedAuthorStories = selectedStoryAuthor
    ? stories.filter(s => s.authorId === selectedStoryAuthor)
    : [];

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await loadFeedData(true);
    } finally {
      setIsRefreshing(false);
    }
  }, [loadFeedData]);

  const renderPost = useCallback(({ item }: { item: Post }) => (
    <PostCard
      post={item}
      onLike={handleLikePost}
      onComment={handleCommentPost}
      onReply={handleReplyPost}
      onLikeComment={handleLikeComment}
      onDelete={handleDeletePost}
      onEdit={handleEditPost}
      onReport={handleReportPost}
      onPollVote={handlePollVote}
    />
  ), [handleLikePost, handleCommentPost, handleReplyPost, handleLikeComment, handleDeletePost, handleEditPost, handleReportPost, handlePollVote]);

  const keyExtractor = useCallback((item: Post) => item.id, []);

  const listHeader = (
    <View>
      <DailyWelcome />
      <HomeServices />
      {partialLoad && (
        <View style={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1,
          borderRadius: radius.md, paddingLeft: 14, marginBottom: 14, flexDirection: 'row', alignItems: 'center' }}>
          <Text accessibilityLiveRegion="polite" style={{ flex: 1, paddingVertical: 10, color: colors.text, ...typography.body }}>
            {od ? 'କିଛି ତଥ୍ୟ ଲୋଡ୍ ହୋଇପାରିଲା ନାହିଁ।' : 'Some updates could not be loaded.'}
          </Text>
          <TouchableOpacity accessibilityRole="button" onPress={handleRefresh} disabled={isRefreshing}
            style={{ minHeight: 48, paddingHorizontal: 14, justifyContent: 'center', opacity: isRefreshing ? .5 : 1 }}>
            <Text style={{ color: colors.accent, ...typography.label }}>{t('common', 'retry')}</Text>
          </TouchableOpacity>
        </View>
      )}
      <CreatePost onPostCreate={handleCreatePost} initialContent={sharedText} />
      <StoryRing
        stories={stories}
        onAddStory={handleAddStory}
        onViewStory={handleViewStory}
      />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      {/* Polished Top Header */}
      <View style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: festival ? accent + '15' : colors.bg }}>
        <View style={{ flexDirection: 'row', flex: 1, alignItems: 'center', gap: spacing.sm }}>
          {festival ? (
            <View style={{ width: 36, height: 36, borderRadius: radius.full, padding: 2, borderWidth: 2, borderColor: accent, alignItems: 'center', justifyContent: 'center' }}>
              <Image
                source={require('../../../assets/logo.png')}
                style={{ width: 30, height: 30, borderRadius: radius.lg }}
                contentFit="cover"
              />
            </View>
          ) : (
            <Image
              source={require('../../../assets/logo.png')}
              style={{ width: 32, height: 32, borderRadius: radius.lg }}
              contentFit="cover"
            />
          )}
          <Text numberOfLines={2} style={{ flexShrink: 1, color: colors.text, letterSpacing: 0.3, ...typography.title }}>{t('common', 'appName')}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <TouchableOpacity
            accessibilityRole="button" accessibilityLabel={od ? 'ଘୋଷଣା' : 'Announcements'}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              navigation.navigate('Announcements');
            }}
            style={{ padding: spacing.md, backgroundColor: colors.card, borderRadius: radius.full, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border }}
          >
            <Megaphone size={20} color={colors.primaryLight} />
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button" accessibilityLabel={t('nav', 'notifications')}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              navigation.navigate('Notifications');
            }}
            style={{ padding: spacing.md, backgroundColor: colors.card, borderRadius: radius.full, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border }}
          >
            <Bell size={20} color={colors.text} />
            {unreadCount > 0 && (
              <View style={{ position: 'absolute', top: -6, right: -6, backgroundColor: colors.error, borderRadius: radius.full, minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xs, borderWidth: 1, borderColor: colors.bg }}>
                <Text style={{ color: '#ffffff', fontSize: 9, fontWeight: '700', lineHeight: 9 }}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Global Search Component inside the header flow */}
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xs, backgroundColor: colors.bg }}>
        <GlobalSearch />
      </View>

        <View style={{ flex: 1 }}>
          <FlashList
            maintainVisibleContentPosition={{ disabled: true }}
            data={posts}
            keyExtractor={keyExtractor}
            renderItem={renderPost}
            contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: insets.bottom + 80 }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
                progressBackgroundColor={colors.card}
              />
            }
            ListHeaderComponent={listHeader}
            ListEmptyComponent={
              isLoading ? <FeedSkeleton colors={colors} spacing={spacing} radius={radius} /> :
              partialLoad ? null :
              <EmptyState
                emoji="📰"
                title={t('feed', 'noPostsTitle')}
                subtitle={t('feed', 'noPostsSubtitle')}
              />
            }
            onEndReached={loadMorePosts}
            onEndReachedThreshold={0.5}
            ListFooterComponent={
              loadingMorePosts ? (
                <View style={{ paddingVertical: spacing.lg, alignItems: 'center' }}>
                  <ActivityIndicator size="small" color={colors.primary} />
                </View>
              ) : null
            }
          />
        </View>
      {/* Story Viewer Overlay */}
      {showStoryViewer && selectedStoryAuthor && (
        <StoryViewer
          visible={showStoryViewer}
          stories={selectedAuthorStories}
          currentMemberId={member?.membership_no}
          onClose={() => {
            setShowStoryViewer(false);
            setSelectedStoryAuthor(null);
          }}
          onStoryViewed={(storyId) => {
            // Mark locally viewed
            setStories(prev =>
              prev.map(s => s.id === storyId ? { ...s, viewed: true } : s)
            );
          }}
          onStoryDeleted={(storyId) => {
            setStories(prev => prev.filter(s => s.id !== storyId));
          }}
          onStoryLiked={(storyId, liked, likesCount) => {
            setStories(prev =>
              prev.map(s => s.id === storyId ? { ...s, isLiked: liked, likesCount } : s)
            );
          }}
        />
      )}
    </View>
  );
}
