import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  TouchableWithoutFeedback,
  TextInput,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import AppText from './common/AppText';
import Avatar from './Avatar';
import { WorkItemIcon } from './common/getWorkItemIcon';
import { useAuthLayout } from '../hooks/useAuthLayout';
import { moderateScale } from '../utils/responsive';
import { ThemeColors } from '../constants/Colors';
import { Radius } from '../constants/Radius';
import {
  getPriorityLabel,
  TaskPriority,
  TASK_PRIORITY_OPTIONS,
  getPriorityThemeColor,
} from '../utils/enum';
import { ProjectMember } from '../types/project.type';
import MemberPickerModal from './MemberPickerModal';

interface DetailItem {
  label: string;
  value: string;
  initials?: string;
  color?: string;
  imageUrl?: string | null;
  dot?: string;
  isLoading?: boolean;
}

interface Props {
  details: DetailItem[];
  colors: ThemeColors;
  editableFields?: {
    priority?: boolean;
    storyPoints?: boolean;
    assignee?: boolean;
    reporter?: boolean;
    dueDate?: boolean;
    sprint?: boolean;
    userStory?: boolean;
  };
  onPrioritySelect?: (priority: string) => void;
  onAssigneeSelect?: (member: ProjectMember | null) => void;
  onReporterSelect?: (member: ProjectMember | null) => void;
  onDueDatePress?: () => void;
  onSprintPress?: () => void;
  onUserStoryPress?: () => void;
  members?: ProjectMember[];
  membersLoading?: boolean;
  membersLoadingMore?: boolean;
  membersHasNextPage?: boolean;
  onMembersSearchChange?: (query: string) => void;
  onLoadMoreMembers?: () => void;
  storyPointsInputProps?: {
    value: string;
    onChangeText: (text: string) => void;
    onBlur: () => void;
    editable?: boolean;
  };
  canEditDetails?: boolean;
}

export const IssueMetaDetails: React.FC<Props> = ({
  details,
  colors,
  editableFields,
  onPrioritySelect,
  onAssigneeSelect,
  onReporterSelect,
  onDueDatePress,
  onSprintPress,
  onUserStoryPress,
  members = [],
  membersLoading = false,
  membersLoadingMore = false,
  membersHasNextPage = false,
  onMembersSearchChange,
  onLoadMoreMembers,
  storyPointsInputProps,
  canEditDetails,
}) => {
  const { layout, isSmallHeight } = useAuthLayout();
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);
  const [showReporterDropdown, setShowReporterDropdown] = useState(false);
  const [memberPickerAnchor, setMemberPickerAnchor] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const assigneeTriggerRef = useRef<any>(null);
  const reporterTriggerRef = useRef<any>(null);

  useEffect(() => {
    if (!canEditDetails) {
      setShowPriorityDropdown(false);
      setShowAssigneeDropdown(false);
      setShowReporterDropdown(false);
    }
  }, [canEditDetails]);

  const CONTROL_WIDTH = moderateScale(140);
  const togglePriorityDropdown = () => {
    if (!canEditDetails || !editableFields?.priority) {
      return;
    }
    setShowAssigneeDropdown(false);
    setShowReporterDropdown(false);
    setShowPriorityDropdown(prev => !prev);
  };

  const handlePrioritySelect = (option: TaskPriority) => {
    setShowPriorityDropdown(false);
    onPrioritySelect?.(option);
  };

  const handleAssigneeSelect = (member: ProjectMember | null) => {
    setShowAssigneeDropdown(false);
    onAssigneeSelect?.(member);
  };

  const handleReporterSelect = (member: ProjectMember | null) => {
    setShowReporterDropdown(false);
    onReporterSelect?.(member);
  };

  const openMemberPicker = (target: 'assignee' | 'reporter') => {
    const triggerRef =
      target === 'assignee' ? assigneeTriggerRef : reporterTriggerRef;
    const showPicker = (anchor: {
      x: number;
      y: number;
      width: number;
      height: number;
    }) => {
      setMemberPickerAnchor(anchor);
      setShowPriorityDropdown(false);
      setShowAssigneeDropdown(target === 'assignee');
      setShowReporterDropdown(target === 'reporter');
    };

    const measureInWindow = triggerRef.current?.measureInWindow;
    if (measureInWindow) {
      measureInWindow.call(
        triggerRef.current,
        (x: number, y: number, width: number, height: number) =>
          showPicker({ x, y, width, height }),
      );
    } else {
      showPicker({ x: 8, y: 100, width: CONTROL_WIDTH, height: 36 });
    }
  };

  return (
    <View
      className='mt-3'
      style={{ backgroundColor: colors.card || colors.surface }}
    >
      {details.map(item => {
        const isAssigneeRow = item.label === 'Assignee';
        const isReporterRow = item.label === 'Reporter';
        const isPriorityRow = item.label === 'Priority';
        const isStoryPointsRow = item.label === 'Story pts';
        const isDueDateRow =
          item.label === 'Due date' || item.label === 'Due Date';
        const isSprintRow = item.label === 'Sprint';
        const isUserStoryRow =
          item.label === 'User story' || item.label === 'User Story';

        const canEdit = canEditDetails ?? false;
        const isAssigneeEditable =
          isAssigneeRow && canEdit && !!editableFields?.assignee;
        const isReporterEditable =
          isReporterRow && canEdit && !!editableFields?.reporter;
        const isPriorityEditable =
          isPriorityRow && canEdit && !!editableFields?.priority;
        const isStoryPointsEditable =
          isStoryPointsRow && canEdit && !!editableFields?.storyPoints;
        const isDueDateEditable =
          isDueDateRow && canEdit && !!editableFields?.dueDate;
        const isSprintEditable =
          isSprintRow && canEdit && !!editableFields?.sprint;
        const isUserStoryEditable =
          isUserStoryRow && canEdit && !!editableFields?.userStory;

        const rowZIndex = isAssigneeRow
          ? showAssigneeDropdown
            ? 60
            : 30
          : isReporterRow
            ? showReporterDropdown
              ? 50
              : 20
            : isPriorityRow
              ? showPriorityDropdown
                ? 40
                : 10
              : 1;

        return (
          <View
            key={item.label}
            className='flex-row items-center justify-between border-b'
            style={{
              zIndex: rowZIndex,
              borderColor: colors.itemDivider || colors.border,
              paddingHorizontal: layout.paddingHorizontal,
              paddingVertical: isSmallHeight
                ? layout.largeSectionGap
                : layout.sectionGap,
            }}
          >
            <AppText variant='body' color={colors.textSecondary}>
              {item.label}
            </AppText>

            {item.isLoading ? (
              <View
                style={{ width: CONTROL_WIDTH }}
                className='items-end justify-center'
              >
                <View
                  className='animate-pulse rounded bg-gray-200 dark:bg-gray-700'
                  style={{ width: 60, height: 16 }}
                />
              </View>
            ) : isAssigneeEditable ? (
              <View ref={assigneeTriggerRef} collapsable={false}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => openMemberPicker('assignee')}
                  className='flex-row items-center justify-between rounded-md border'
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    paddingHorizontal: 8,
                    paddingVertical: 6,
                    width: CONTROL_WIDTH,
                  }}
                >
                  <View
                    className='mr-1 flex-1 flex-row items-center'
                    style={{ gap: 6 }}
                  >
                    {item.value !== 'Unassigned' && item.initials ? (
                      <Avatar
                        size='small'
                        initials={item.initials}
                        color={item.color || colors.primary}
                        imageUrl={item.imageUrl}
                      />
                    ) : (
                      <View
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 10,
                          backgroundColor: colors.border,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Ionicons
                          name='person-outline'
                          size={12}
                          color={colors.textSecondary}
                        />
                      </View>
                    )}
                    <AppText
                      variant='body'
                      color={
                        item.value !== 'Unassigned'
                          ? colors.text
                          : colors.textSecondary
                      }
                      className='text-xs font-semibold'
                      numberOfLines={1}
                      style={{ flex: 1 }}
                    >
                      {item.value}
                    </AppText>
                  </View>
                  <Ionicons
                    name='chevron-down'
                    size={14}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            ) : isReporterEditable ? (
              <View ref={reporterTriggerRef} collapsable={false}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => openMemberPicker('reporter')}
                  className='flex-row items-center justify-between rounded-md border'
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    paddingHorizontal: 8,
                    paddingVertical: 6,
                    width: CONTROL_WIDTH,
                  }}
                >
                  <View
                    className='mr-1 flex-1 flex-row items-center'
                    style={{ gap: 6 }}
                  >
                    {item.value !== 'N/A' &&
                    item.value !== 'Unassigned' &&
                    item.initials ? (
                      <Avatar
                        size='small'
                        initials={item.initials}
                        color={item.color || colors.secondary}
                        imageUrl={item.imageUrl}
                      />
                    ) : (
                      <View
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 10,
                          backgroundColor: colors.border,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Ionicons
                          name='person-outline'
                          size={12}
                          color={colors.textSecondary}
                        />
                      </View>
                    )}
                    <AppText
                      variant='body'
                      color={
                        item.value !== 'N/A' && item.value !== 'Unassigned'
                          ? colors.text
                          : colors.textSecondary
                      }
                      className='text-xs font-semibold'
                      numberOfLines={1}
                      style={{ flex: 1 }}
                    >
                      {item.value}
                    </AppText>
                  </View>
                  <Ionicons
                    name='chevron-down'
                    size={14}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            ) : isPriorityEditable ? (
              <View
                className='relative z-50 items-end'
                style={{ width: CONTROL_WIDTH }}
              >
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={togglePriorityDropdown}
                  className='flex-row items-center justify-between rounded-md border'
                  style={{
                    backgroundColor: `${getPriorityThemeColor(
                      item.value.toLowerCase() as TaskPriority,
                      colors,
                    )}1A`,
                    borderColor: colors.border,
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    width: CONTROL_WIDTH,
                  }}
                >
                  <View className='flex-row items-center' style={{ gap: 6 }}>
                    <View
                      className='rounded-full'
                      style={{
                        width: 6,
                        height: 6,
                        backgroundColor: getPriorityThemeColor(
                          item.value.toLowerCase() as TaskPriority,
                          colors,
                        ),
                      }}
                    />
                    <AppText
                      variant='body'
                      color={getPriorityThemeColor(
                        item.value.toLowerCase() as TaskPriority,
                        colors,
                      )}
                      className='text-xs font-semibold'
                    >
                      {item.value}
                    </AppText>
                  </View>
                  <Ionicons
                    name={showPriorityDropdown ? 'chevron-up' : 'chevron-down'}
                    size={12}
                    color={getPriorityThemeColor(
                      item.value.toLowerCase() as TaskPriority,
                      colors,
                    )}
                  />
                </TouchableOpacity>

                {showPriorityDropdown && (
                  <>
                    <TouchableWithoutFeedback onPress={togglePriorityDropdown}>
                      <View
                        className='absolute inset-0 z-40'
                        style={{
                          width: 1000,
                          height: 1000,
                          left: -500,
                          top: -500,
                        }}
                      />
                    </TouchableWithoutFeedback>

                    <View
                      className='absolute right-0 z-50 border shadow-md'
                      style={{
                        top: '100%',
                        marginTop: 4,
                        width: CONTROL_WIDTH,
                        borderRadius: Radius.sm,
                        backgroundColor: colors.card || colors.surface,
                        borderColor: colors.border,
                        paddingHorizontal: 8,
                        paddingVertical: 6,
                        gap: 4,
                      }}
                    >
                      {TASK_PRIORITY_OPTIONS.map(option => {
                        const isSelected = item.value.toLowerCase() === option;
                        const optionColor = getPriorityThemeColor(
                          option,
                          colors,
                        );
                        return (
                          <TouchableOpacity
                            key={option}
                            activeOpacity={0.8}
                            onPress={() => handlePrioritySelect(option)}
                            className='flex-row items-center rounded py-1.5 ps-0.5'
                            style={{ gap: 8 }}
                          >
                            <View
                              className='rounded-full'
                              style={{
                                width: 6,
                                height: 6,
                                backgroundColor: optionColor,
                              }}
                            />
                            <AppText
                              variant='body'
                              color={isSelected ? optionColor : colors.text}
                              className={
                                isSelected
                                  ? 'text-xs font-bold'
                                  : 'text-xs font-normal'
                              }
                            >
                              {getPriorityLabel(option)}
                            </AppText>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </>
                )}
              </View>
            ) : isStoryPointsEditable && storyPointsInputProps ? (
              <View
                className='flex-row items-center justify-end'
                style={{ width: CONTROL_WIDTH }}
              >
                <TextInput
                  value={storyPointsInputProps.value}
                  onChangeText={storyPointsInputProps.onChangeText}
                  onBlur={storyPointsInputProps.onBlur}
                  editable={storyPointsInputProps.editable ?? true}
                  keyboardType='numeric'
                  textAlign='center'
                  maxLength={3}
                  style={{
                    width: CONTROL_WIDTH,
                    paddingVertical: 6,
                    paddingHorizontal: 10,
                    borderRadius: Radius.sm,
                    borderWidth: 1,
                    borderColor: colors.border,
                    backgroundColor: colors.surface,
                    color: colors.text,
                    fontSize: layout.bodyFontSize * 0.9,
                  }}
                />
              </View>
            ) : isDueDateRow && isDueDateEditable ? (
              <View className='items-end' style={{ width: CONTROL_WIDTH }}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={onDueDatePress}
                  className='flex-row items-center justify-between rounded-md border'
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    paddingHorizontal: 8,
                    paddingVertical: 6,
                    width: CONTROL_WIDTH,
                  }}
                >
                  <View
                    className='mr-1 flex-1 flex-row items-center'
                    style={{ gap: 6 }}
                  >
                    <Ionicons
                      name='calendar-outline'
                      size={14}
                      color={colors.textSecondary}
                    />
                    <AppText
                      variant='body'
                      color={
                        item.value && item.value !== 'None'
                          ? colors.text
                          : colors.textSecondary
                      }
                      className='text-xs font-semibold'
                      numberOfLines={1}
                      style={{ flex: 1 }}
                    >
                      {item.value || 'None'}
                    </AppText>
                  </View>
                  <Ionicons
                    name='calendar'
                    size={12}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            ) : isDueDateRow ? (
              <View
                className='flex-row items-center'
                style={{ width: CONTROL_WIDTH, gap: 6 }}
              >
                <Ionicons
                  name='calendar-outline'
                  size={14}
                  color={colors.textSecondary}
                />
                <AppText variant='body' color={colors.text}>
                  {item.value || 'None'}
                </AppText>
              </View>
            ) : isSprintRow && isSprintEditable ? (
              <View className='items-end' style={{ width: CONTROL_WIDTH }}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={onSprintPress}
                  className='flex-row items-center justify-between rounded-md border'
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    paddingHorizontal: 8,
                    paddingVertical: 6,
                    width: CONTROL_WIDTH,
                  }}
                >
                  <View
                    className='mr-1 flex-1 flex-row items-center'
                    style={{ gap: 6 }}
                  >
                    <WorkItemIcon type='sprint' size={14} />
                    <AppText
                      variant='body'
                      color={
                        item.value &&
                        item.value !== 'None' &&
                        item.value !== 'No Sprint'
                          ? colors.text
                          : colors.textSecondary
                      }
                      className='text-xs font-semibold'
                      numberOfLines={1}
                      style={{ flex: 1 }}
                    >
                      {item.value || 'No Sprint'}
                    </AppText>
                  </View>
                  <Ionicons
                    name='chevron-forward'
                    size={12}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            ) : isSprintRow ? (
              <View
                className='flex-row items-center'
                style={{ width: CONTROL_WIDTH, gap: 6 }}
              >
                <WorkItemIcon type='sprint' size={14} />
                <AppText variant='body' color={colors.text} numberOfLines={1}>
                  {item.value || 'No Sprint'}
                </AppText>
              </View>
            ) : isUserStoryRow && isUserStoryEditable ? (
              <View className='items-end' style={{ width: CONTROL_WIDTH }}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={onUserStoryPress}
                  className='flex-row items-center justify-between rounded-md border'
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    paddingHorizontal: 8,
                    paddingVertical: 6,
                    width: CONTROL_WIDTH,
                  }}
                >
                  <View
                    className='mr-1 flex-1 flex-row items-center'
                    style={{ gap: 6 }}
                  >
                    <WorkItemIcon type='user_story' size={14} />
                    <AppText
                      variant='body'
                      color={
                        item.value &&
                        item.value !== 'None' &&
                        item.value !== 'Storyless'
                          ? colors.text
                          : colors.textSecondary
                      }
                      className='text-xs font-semibold'
                      numberOfLines={1}
                      style={{ flex: 1 }}
                    >
                      {item.value || 'None'}
                    </AppText>
                  </View>
                  <Ionicons
                    name='chevron-forward'
                    size={12}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            ) : isUserStoryRow ? (
              <View
                className='flex-row items-center'
                style={{ width: CONTROL_WIDTH, gap: 6 }}
              >
                <WorkItemIcon type='user_story' size={14} />
                <AppText variant='body' color={colors.text} numberOfLines={1}>
                  {item.value || 'None'}
                </AppText>
              </View>
            ) : (isAssigneeRow || isReporterRow) &&
              (item.value === 'N/A' || item.value === 'Unassigned') ? (
              <View
                className='flex-row items-center'
                style={{
                  width: CONTROL_WIDTH,
                  justifyContent: 'flex-start',
                  gap: layout.elementGap,
                }}
              >
                <View
                  className='items-center justify-center rounded-full'
                  style={{
                    width: 24,
                    height: 24,
                    backgroundColor: colors.primary,
                  }}
                >
                  <Ionicons name='person' size={14} color={colors.white} />
                </View>
                <AppText
                  variant='body'
                  color={colors.textSecondary}
                  numberOfLines={1}
                  style={{ flex: 1 }}
                >
                  {item.value}
                </AppText>
              </View>
            ) : item.initials ? (
              <View
                className='flex-row items-center'
                style={{ width: CONTROL_WIDTH, gap: layout.elementGap }}
              >
                <Avatar
                  size='small'
                  initials={item.initials}
                  color={item.color || colors.primary}
                  imageUrl={item.imageUrl}
                />
                <AppText variant='body' color={colors.text} numberOfLines={1}>
                  {item.value}
                </AppText>
              </View>
            ) : item.dot ? (
              <View
                className='flex-row items-center'
                style={{
                  width: CONTROL_WIDTH,
                  gap: layout.elementGap,
                  justifyContent: 'flex-start',
                }}
              >
                <Ionicons name='flag' size={14} color={item.dot} />
                <AppText variant='body' color={colors.text}>
                  {item.value}
                </AppText>
              </View>
            ) : (
              <View style={{ width: CONTROL_WIDTH, alignItems: 'flex-start' }}>
                <AppText variant='body' color={colors.text}>
                  {item.value}
                </AppText>
              </View>
            )}
          </View>
        );
      })}
      <MemberPickerModal
        visible={showAssigneeDropdown}
        anchor={memberPickerAnchor}
        title='Assignee'
        emptyOptionLabel='Unassigned'
        members={members}
        colors={colors}
        loading={membersLoading}
        loadingMore={membersLoadingMore}
        hasNextPage={membersHasNextPage}
        onClose={() => setShowAssigneeDropdown(false)}
        onSelect={handleAssigneeSelect}
        onSearchChange={onMembersSearchChange ?? (() => {})}
        onLoadMore={onLoadMoreMembers ?? (() => {})}
      />
      <MemberPickerModal
        visible={showReporterDropdown}
        anchor={memberPickerAnchor}
        title='Reporter'
        emptyOptionLabel='Unassigned (N/A)'
        members={members}
        colors={colors}
        loading={membersLoading}
        loadingMore={membersLoadingMore}
        hasNextPage={membersHasNextPage}
        onClose={() => setShowReporterDropdown(false)}
        onSelect={handleReporterSelect}
        onSearchChange={onMembersSearchChange ?? (() => {})}
        onLoadMore={onLoadMoreMembers ?? (() => {})}
      />
    </View>
  );
};
