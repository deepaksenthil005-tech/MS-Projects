import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import AppText from './common/AppText';
import { ProjectMember } from '../types/project.type';
import { ThemeColors } from '../constants/Colors';
import { Radius } from '../constants/Radius';
import { moderateScale } from '../utils/responsive';

interface Props {
  visible: boolean;
  anchor: { x: number; y: number; width: number; height: number } | null;
  title: string;
  emptyOptionLabel: string;
  members: ProjectMember[];
  colors: ThemeColors;
  loading: boolean;
  loadingMore: boolean;
  hasNextPage: boolean;
  onClose: () => void;
  onSelect: (member: ProjectMember | null) => void;
  onSearchChange: (query: string) => void;
  onLoadMore: () => void;
}

const MemberPickerModal: React.FC<Props> = ({
  visible,
  anchor,
  title,
  emptyOptionLabel,
  members,
  colors,
  loading,
  loadingMore,
  hasNextPage,
  onClose,
  onSelect,
  onSearchChange,
  onLoadMore,
}) => {
  const [search, setSearch] = useState('');
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const dropdownWidth = moderateScale(190);
  const maxDropdownHeight = moderateScale(260);
  const availableBelow = anchor
    ? windowHeight - anchor.y - anchor.height - 8
    : 0;
  const availableAbove = anchor ? anchor.y - 8 : 0;
  const openBelow = availableBelow >= Math.min(maxDropdownHeight, 180);
  const dropdownHeight = Math.max(
    120,
    Math.min(maxDropdownHeight, openBelow ? availableBelow : availableAbove),
  );
  const left = anchor
    ? Math.max(
        8,
        Math.min(
          anchor.x + anchor.width - dropdownWidth,
          windowWidth - dropdownWidth - 8,
        ),
      )
    : 8;
  const top = anchor
    ? openBelow
      ? anchor.y + anchor.height + 4
      : Math.max(8, anchor.y - dropdownHeight - 4)
    : 8;

  useEffect(() => {
    if (!visible) return;
    const timeout = setTimeout(() => onSearchChange(search.trim()), 300);
    return () => clearTimeout(timeout);
  }, [search, visible, onSearchChange]);

  const renderMember = ({ item }: { item: ProjectMember }) => {
    const name = item.full_name || item.username || 'Unknown';
    const initial = name.charAt(0).toUpperCase();
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onSelect(item)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          paddingVertical: 8,
          paddingHorizontal: 6,
          borderRadius: Radius.xs,
        }}
      >
        {item.avatar_url ? (
          <Image
            source={{ uri: item.avatar_url }}
            style={{ width: 24, height: 24, borderRadius: 12 }}
            resizeMode='cover'
          />
        ) : (
          <View
            style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: item.color || colors.primary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AppText variant='caption' color='#FFF' style={{ fontSize: 10 }}>
              {initial}
            </AppText>
          </View>
        )}
        <AppText
          variant='body'
          color={colors.text}
          className='text-xs'
          numberOfLines={1}
          style={{ flex: 1 }}
        >
          {name}
        </AppText>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View
        style={{
          flex: 1,
          backgroundColor: 'transparent',
        }}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={onClose}
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
        />
        <View
          style={{
            position: 'absolute',
            top,
            left,
            width: dropdownWidth,
            maxHeight: dropdownHeight,
            backgroundColor: colors.card || colors.surface,
            borderRadius: Radius.md,
            borderColor: colors.border,
            borderWidth: 1,
            padding: moderateScale(8),
            elevation: 8,
            shadowColor: '#000',
            shadowOpacity: 0.15,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 3 },
          }}
        >
          <View
            className='mb-1 flex-row items-center rounded-md border px-2'
            style={{
              borderColor: colors.border,
              backgroundColor: colors.surface,
              height: 32,
            }}
          >
            <Ionicons
              name='search-outline'
              size={16}
              color={colors.textSecondary}
            />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder={`Search ${title.toLowerCase()}...`}
              placeholderTextColor={colors.textSecondary}
              style={{
                flex: 1,
                padding: 0,
                marginLeft: 6,
                color: colors.text,
                fontSize: 12,
              }}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons
                  name='close-circle'
                  size={16}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            )}
          </View>
          <FlatList
            data={members}
            keyExtractor={item => String(item.user_id)}
            renderItem={renderMember}
            nestedScrollEnabled
            keyboardShouldPersistTaps='always'
            onEndReached={hasNextPage ? onLoadMore : undefined}
            onEndReachedThreshold={0.4}
            ListHeaderComponent={
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => onSelect(null)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  paddingVertical: 8,
                  paddingHorizontal: 6,
                }}
              >
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    backgroundColor: colors.primary,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name='person' size={13} color={colors.white} />
                </View>
                <AppText
                  variant='body'
                  color={colors.textSecondary}
                  className='text-xs'
                >
                  {emptyOptionLabel}
                </AppText>
              </TouchableOpacity>
            }
            ListEmptyComponent={
              loading ? null : (
                <AppText
                  variant='caption'
                  color={colors.textSecondary}
                  style={{ padding: 12, textAlign: 'center' }}
                >
                  No members found
                </AppText>
              )
            }
            ListFooterComponent={
              loading || loadingMore ? (
                <ActivityIndicator
                  size='small'
                  color={colors.primary}
                  style={{ padding: 10 }}
                />
              ) : null
            }
            style={{
              maxHeight: Math.max(80, dropdownHeight - moderateScale(42)),
            }}
          />
        </View>
      </View>
    </Modal>
  );
};

export default MemberPickerModal;
