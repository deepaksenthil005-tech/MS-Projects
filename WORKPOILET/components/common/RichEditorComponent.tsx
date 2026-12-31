import React, {
  useRef,
  useEffect,
  useImperativeHandle,
  forwardRef,
  useState,
} from 'react';
import {
  View,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  ViewStyle,
} from 'react-native';
import {
  RichEditor,
  RichToolbar,
  actions,
} from 'react-native-pell-rich-editor';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../hooks/useTheme';
import { useAuthLayout } from '../../hooks/useAuthLayout';
import { moderateScale } from '../../utils/responsive';
import { Radius } from '../../constants/Radius';
import AppText from './AppText';
import { AttachmentFile } from '../../types/attachment.type';

export interface ToolbarActionConfig {
  action: any;
  icon?: React.ReactNode;
  customRender?: (props: {
    tintColor: string;
    iconSize: number;
  }) => React.ReactNode;
}

export interface RichEditorComponentRef {
  focus: () => void;
  blur: () => void;
  setContentHTML: (html: string) => void;
  getContentHtml: () => Promise<string>;
  clear: () => void;
}

export interface RichEditorComponentProps {
  initialContentHTML?: string;
  placeholder?: string;
  onChange?: (html: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  disabled?: boolean;
  minHeight?: number;
  maxHeight?: number;
  showToolbar?: boolean;
  toolbarActions?: ToolbarActionConfig[];
  attachments?: AttachmentFile[];
  onAttachmentsChange?: (attachments: AttachmentFile[]) => void;
  onUploadAttachment?: (file: AttachmentFile) => Promise<void>;
  showAttachmentPicker?: boolean;
  readOnly?: boolean;
  editorStyle?: ViewStyle;
  containerStyle?: ViewStyle;
  toolbarStyle?: ViewStyle;
  placeholderTextColor?: string;
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
  borderRadius?: number;
}

const defaultToolbarActions: ToolbarActionConfig[] = [
  { action: actions.setBold },
  { action: actions.setItalic },
  { action: actions.setUnderline },
  { action: actions.heading1 },
  { action: actions.heading2 },
  { action: actions.insertBulletsList },
  { action: actions.insertOrderedList },
  { action: actions.insertLink },
  { action: actions.alignLeft },
  { action: actions.alignCenter },
  { action: actions.alignRight },
  { action: actions.undo },
  { action: actions.redo },
];

const attachmentToolbarActions: ToolbarActionConfig[] = [
  { action: actions.setBold },
  { action: actions.setItalic },
  { action: actions.setUnderline },
  { action: actions.heading1 },
  { action: actions.heading2 },
  { action: actions.insertBulletsList },
  { action: actions.insertOrderedList },
  { action: actions.indent },
  { action: actions.outdent },
  { action: actions.checkboxList },
  { action: actions.insertLink },
  { action: actions.alignLeft },
  { action: actions.alignCenter },
  { action: actions.alignRight },
  { action: actions.removeFormat },
  { action: actions.undo },
  { action: actions.redo },
];

export const RichEditorComponent = forwardRef<
  RichEditorComponentRef,
  RichEditorComponentProps
>(
  (
    {
      initialContentHTML = '',
      placeholder = 'Enter text...',
      onChange,
      onFocus,
      onBlur,
      disabled = false,
      minHeight = 120,
      maxHeight = 280,
      showToolbar = true,
      toolbarActions,
      attachments = [],
      onAttachmentsChange,
      onUploadAttachment,
      showAttachmentPicker = false,
      readOnly = false,
      editorStyle,
      containerStyle,
      toolbarStyle,
      placeholderTextColor,
      backgroundColor,
      textColor,
      borderColor,
      borderRadius,
    },
    ref,
  ) => {
    const { colors } = useTheme();
    const { layout } = useAuthLayout();
    const editorRef = useRef<RichEditor>(null);
    const [isFocused, setIsFocused] = useState(false);

    useImperativeHandle(ref, () => ({
      focus: () => editorRef.current?.focusContentEditor(),
      blur: () => editorRef.current?.blurContentEditor(),
      setContentHTML: (html: string) => editorRef.current?.setContentHTML(html),
      getContentHtml: () =>
        editorRef.current?.getContentHtml() || Promise.resolve(''),
      clear: () => editorRef.current?.setContentHTML(''),
    }));

    useEffect(() => {
      if (initialContentHTML) {
        const timer = setTimeout(() => {
          editorRef.current?.setContentHTML(initialContentHTML);
        }, 50);
        return () => clearTimeout(timer);
      }
    }, [initialContentHTML]);

    const handleRemoveAttachment = (id: string) => {
      onAttachmentsChange?.(attachments.filter(item => item.id !== id));
    };

    const handleChoosePhotoOrVideo = async () => {
      // Implementation would be passed via props or context
    };

    const renderToolbar = () => {
      const actionsToUse =
        toolbarActions ||
        (attachments.length > 0
          ? attachmentToolbarActions
          : defaultToolbarActions);

      return (
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: borderColor || colors.border,
            backgroundColor: backgroundColor || colors.card,
            ...toolbarStyle,
          }}
        >
          <View className='flex-row items-center justify-between'>
            {showAttachmentPicker && (
              <TouchableOpacity
                onPress={handleChoosePhotoOrVideo}
                disabled={disabled}
                style={{ paddingHorizontal: 10, paddingVertical: 8 }}
              >
                <Ionicons name='add' size={22} color={colors.primary} />
              </TouchableOpacity>
            )}

            <View
              style={{
                width: 1,
                height: 20,
                backgroundColor: borderColor || colors.border,
                marginHorizontal: 4,
              }}
            />

            <RichToolbar
              editor={editorRef}
              actions={actionsToUse.map(a => a.action)}
              iconTint={colors.textSecondary}
              selectedIconTint={colors.primary}
              iconGap={12}
              iconMap={actionsToUse.reduce(
                (map, config) => {
                  if (config.customRender) {
                    map[config.action] = config.customRender;
                  }
                  return map;
                },
                {} as Record<any, any>,
              )}
              style={{ backgroundColor: 'transparent', flex: 1 }}
              flatContainerStyle={{ flexGrow: 1 }}
            />
          </View>
        </View>
      );
    };

    const renderAttachments = () => {
      if (attachments.length === 0) return null;

      return (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps='always'
          contentContainerStyle={{
            paddingHorizontal: 8,
            paddingVertical: 8,
            gap: 8,
          }}
          style={{
            borderTopWidth: 1,
            borderTopColor: borderColor || colors.border,
          }}
        >
          {attachments.map(item => {
            const isImage = item.type === 'image' || item.type === 'document';
            const isVideo = item.type === 'video';

            return (
              <View
                key={item.id}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 8,
                  backgroundColor: colors.surface,
                  borderColor: borderColor || colors.border,
                  borderWidth: 1,
                  overflow: 'hidden',
                  position: 'relative',
                }}
              >
                {isImage ? (
                  <Image
                    source={{ uri: item.uri }}
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: 7,
                    }}
                    resizeMode='cover'
                  />
                ) : (
                  <View
                    style={{
                      flex: 1,
                      justifyContent: 'center',
                      alignItems: 'center',
                      padding: 4,
                    }}
                  >
                    <Ionicons
                      name={
                        isVideo ? 'videocam-outline' : 'document-text-outline'
                      }
                      size={24}
                      color={colors.primary}
                    />
                    <AppText
                      variant='caption'
                      color={colors.textSecondary}
                      numberOfLines={1}
                      style={{ fontSize: 9, marginTop: 2 }}
                    >
                      {item.name}
                    </AppText>
                  </View>
                )}

                {item.isUploading && (
                  <View
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backgroundColor: 'rgba(0,0,0,0.4)',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <ActivityIndicator
                      size='small'
                      color={colors.white || '#FFFFFF'}
                    />
                  </View>
                )}

                {!disabled && !item.isUploading && (
                  <TouchableOpacity
                    onPress={() => handleRemoveAttachment(item.id)}
                    style={{
                      position: 'absolute',
                      top: -6,
                      right: -6,
                      backgroundColor: colors.card,
                      borderRadius: 10,
                      zIndex: 10,
                    }}
                  >
                    <Ionicons
                      name='close-circle'
                      size={20}
                      color={colors.error || '#FF3B30'}
                    />
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </ScrollView>
      );
    };

    const editorBgColor = backgroundColor || colors.surface;
    const editorTextColor = textColor || colors.text;
    const editorPlaceholderColor = placeholderTextColor || colors.textSecondary;
    const editorBorderColor = borderColor || colors.border;
    const editorBorderRadius = borderRadius ?? Radius.md;

    return (
      <View style={containerStyle}>
        <View
          style={{
            borderWidth: 1,
            borderColor: isFocused ? colors.primary : editorBorderColor,
            borderRadius: editorBorderRadius,
            backgroundColor: editorBgColor,
            overflow: 'hidden',
            ...editorStyle,
          }}
        >
          <RichEditor
            ref={editorRef}
            initialContentHTML={initialContentHTML}
            placeholder={placeholder}
            onChange={onChange}
            onFocus={() => {
              setIsFocused(true);
              onFocus?.();
            }}
            onBlur={() => {
              setIsFocused(false);
              onBlur?.();
            }}
            useContainer
            disabled={disabled || readOnly}
            style={{
              minHeight: moderateScale(minHeight),
              maxHeight: moderateScale(maxHeight),
            }}
            editorStyle={{
              backgroundColor: editorBgColor,
              color: editorTextColor,
              placeholderColor: editorPlaceholderColor,
              contentCSSText: `
                font-size: ${layout.bodyFontSize}px;
                padding: 10px;
                outline: none;
                -webkit-user-select: text;
                user-select: text;
              `,
            }}
          />

          {renderAttachments()}

          {showToolbar && !readOnly && renderToolbar()}
        </View>
      </View>
    );
  },
);

RichEditorComponent.displayName = 'RichEditorComponent';

export default RichEditorComponent;
