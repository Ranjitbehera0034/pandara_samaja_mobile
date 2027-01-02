import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { Calendar, Megaphone } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import type { Post } from '../../types';
import MediaGrid from './MediaGrid';
import MediaViewerModal from './MediaViewerModal';
import RichContent from './RichContent';

// Official notices use a different API from member posts. Never offer
// post reactions, comments, or profile actions for an announcement ID.
export default function AnnouncementCard({item}: {item: Post & { title?: string; rawContent?: string }}) {
  const { colors, spacing, radius, typography } = useTheme();
  const { lang, t } = useLanguage();
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const formattedDate = new Date(item.timestamp).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <View style={{ backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: spacing.lg, marginBottom: spacing.lg }}>
      {/* Card Header */}
      <View style={{ gap: spacing.md, marginBottom: spacing.lg }} className="flex-row items-center">
        <View style={{ backgroundColor: colors.primary + '10', borderColor: colors.primaryLight + '20', borderRadius: radius.full }} className="w-10 h-10 items-center justify-center border">
          <Megaphone size={16} color={colors.primaryLight} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.text, fontFamily: lang === 'od' ? 'NotoSansOriya-Bold' : undefined, ...typography.bodyEmphasis }}>
            {t('announcements', 'officialUpdate')}
          </Text>
          <View style={{ gap: spacing.xs, marginTop: 2 }} className="flex-row items-center">
            <Calendar size={12} color={colors.textMuted} />
            <Text style={{ color: colors.textMuted, ...typography.caption }}>{formattedDate}</Text>
          </View>
        </View>
      </View>

      {/* Title */}
      <Text style={{ color: colors.text, fontFamily: lang === 'od' ? 'NotoSansOriya-Bold' : undefined, marginBottom: spacing.md, ...typography.title }}>
        {item.title || t('announcements', 'defaultTitle')}
      </Text>

      {/* Content */}
      <View style={{ marginBottom: spacing.lg }}>
        <RichContent text={item.rawContent || ''} />
      </View>

      {/* Media Grid */}
      {item.media && item.media.length > 0 && (
        <View style={{ borderTopColor: colors.border + '30', marginTop: spacing.sm, paddingTop: spacing.md }} className="border-t">
          <MediaGrid
            media={item.media}
            onMediaPress={(index) => { setViewerIndex(index); }}
          />
        </View>
      )}
      {viewerIndex !== null && (
        <MediaViewerModal visible media={item.media || []} initialIndex={viewerIndex} onClose={() => setViewerIndex(null)} />
      )}
    </View>
  );
}
