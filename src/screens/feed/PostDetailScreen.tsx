import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../theme/ThemeContext';
import { Post } from '../../types';
import { mapComment, mapPost } from '../../utils/feedUtils';
import { findVisiblePost } from '../../utils/postNotification';
import * as api from '../../api/feed';
import PostCard from '../../components/feed/PostCard';

export default function PostDetailScreen() {
  const { params } = useRoute<any>();
  // Replacing one alert with another must never show the previous post.
  return <PostDetail key={params.postId} id={params.postId} openComments={params.openComments} />;
}

function PostDetail({ id, openComments }: { id: string; openComments: boolean }) {
  const navigation = useNavigation<any>();
  const { colors, spacing, typography, radius } = useTheme();
  const { lang, t } = useLanguage();
  const od = lang === 'od';
  const insets = useSafeAreaInsets();
  const [post, setPost] = useState<Post | null>(null);
  const [lookup, setLookup] = useState({ page: 1 });
  const [status, setStatus] = useState<'loading' | 'error' | 'more' | 'missing' | 'ready'>('loading');
  const [nextPage, setNextPage] = useState(1);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    findVisiblePost(id, lookup.page, controller.signal, api.fetchFeedPosts)
      .then(result => {
        if (!result || controller.signal.aborted) return;
        if (result.post) {
          setPost(mapPost(result.post));
          setStatus('ready');
        } else if (result.nextPage) {
          setNextPage(result.nextPage);
          setStatus('more');
        } else {
          setStatus('missing');
        }
      })
      .catch(error => {
        if (controller.signal.aborted) return;
        const code = error?.response?.status;
        setStatus(code === 403 || code === 404 ? 'missing' : 'error');
      });
    return () => controller.abort();
  }, [id, lookup]);

  const back = () => navigation.canGoBack() ? navigation.goBack() : navigation.navigate('FeedMain');
  const change = async (action: Promise<any>, errorKey: string, done?: (result: any) => void) => {
    try {
      const result = await action;
      if (!result?.success) throw new Error('Post action failed');
      done?.(result);
      return result;
    } catch (error: any) {
      if (error?.response?.status === 404) setStatus('missing');
      else {
        // Reset any failed optimistic likes/comments in the card.
        setRevision(value => value + 1);
        Alert.alert(t('common', 'errorTitle'), t('feed', errorKey));
      }
    }
  };
  const comment = async (_id: string, text: string, parentId?: string) => {
    const data = await change(api.addComment(id, text, parentId), parentId ? 'replyError' : 'commentError');
    if (data?.comment) {
      setPost(previous => previous && { ...previous, commentsCount: (previous.commentsCount ?? 0) + 1 });
      return mapComment(data.comment);
    }
  };

  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
        paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: 1, borderColor: colors.border }}>
        <Pressable onPress={back} accessibilityRole="button" accessibilityLabel={t('common', 'back')}
          style={{ width: 44, height: 44, justifyContent: 'center', alignItems: 'center' }}>
          <ArrowLeft size={22} color={colors.text} />
        </Pressable>
        <Text style={{ ...typography.heading, color: colors.text }}>{od ? 'ପୋଷ୍ଟ' : 'Post'}</Text>
      </View>
      {status === 'loading' ? (
        <ActivityIndicator style={{ flex: 1 }} size="large" color={colors.primaryLight} />
      ) : status === 'ready' && post ? (
        <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
          contentContainerStyle={{ padding: spacing.md }}>
          <PostCard key={revision} post={post} initialCommentsOpen={openComments}
            onLike={() => change(api.likePost(id), 'loadError', data => {
              setPost(previous => previous && { ...previous, isLiked: data.liked, likes: data.likes_count,
                reactions: { ...previous.reactions, like: data.likes_count } });
            })}
            onLikeComment={(_, commentId) => change(api.likeComment(commentId), 'loadError')}
            onComment={comment}
            onReply={(postId, parent, text) => comment(postId, text, parent)}
            onEdit={(_, text) => change(api.editPost(id, text), 'editError', () => {
              setPost(previous => previous && { ...previous, content: text });
            })}
            onDelete={() => change(api.deletePost(id), 'deleteError', () => setStatus('missing'))}
            onReport={(_, reason) => change(api.reportPost(id, reason), 'reportError', () => {
              setStatus('missing');
              Alert.alert(t('feed', 'reportSuccessTitle'), t('feed', 'reportSuccessMessage'));
            })}
          />
        </ScrollView>
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.lg }}>
          <Text style={{ ...typography.body, color: colors.text, textAlign: 'center' }}>
            {status === 'error' ? t('feed', 'loadError') : status === 'more'
              ? (od ? 'ସାମ୍ପ୍ରତିକ ପୋଷ୍ଟଗୁଡ଼ିକରେ ଏହି ପୋଷ୍ଟ ମିଳିଲା ନାହିଁ।' : 'This post wasn’t among the recent posts.')
              : (od ? 'ଏହି ପୋଷ୍ଟ ଆଉ ଉପଲବ୍ଧ ନାହିଁ।' : 'This post is no longer available.')}
          </Text>
          <Pressable accessibilityRole="button"
            onPress={status === 'missing' ? back : () => setLookup({ page: status === 'more' ? nextPage : lookup.page })}
            style={{ padding: spacing.md, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ ...typography.bodyEmphasis, color: colors.text }}>
              {status === 'missing' ? t('common', 'back') : status === 'more'
                ? (od ? 'ପୁରୁଣା ପୋଷ୍ଟ ଖୋଜନ୍ତୁ' : 'Search older posts') : t('common', 'retry')}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
