import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Modal,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import AppText from './common/AppText';
import { PrimaryButton } from './index';
import { useTheme } from '../hooks/useTheme';
import { useAuthLayout } from '../hooks/useAuthLayout';
import { moderateScale } from '../utils/responsive';
import { Radius } from '../constants/Radius';
import { RichEditorComponent } from './common/RichEditorComponent';
import { AttachmentFile } from '../types/attachment.type';

interface PopupModelProps {
  visible: boolean;
  initialDescription: string;
  onClose: () => void;
  onSave: (newDescription: string) => void;
}

export const PopupModel: React.FC<PopupModelProps> = ({
  visible,
  initialDescription,
  onClose,
  onSave,
}) => {
  const { colors } = useTheme();
  const { layout } = useAuthLayout();
  const [draftDescription, setDraftDescription] = useState<string>('');
  const [attachments, setAttachments] = useState<AttachmentFile[]>([]);
  const editorRef = useRef<any>(null);

  useEffect(() => {
    if (visible) {
      setDraftDescription(initialDescription || '');
      const t = setTimeout(() => {
        editorRef.current?.setContentHTML(initialDescription || '');
      }, 50);
      return () => clearTimeout(t);
    }
  }, [visible, initialDescription]);

  const handleSave = async () => {
    const editorHtml = await editorRef.current?.getContentHTML() || draftDescription;
    
    let mediaHtml = '';
    attachments.forEach(att => {
      const url = att.remoteUrl || att.uri;
      if (url) {
        if (att.type === 'video') {
          mediaHtml += `<p><video src="${url}" controls style="max-width: 100%; border-radius: 8px;"></video></p>`;
        } else {
          mediaHtml += `<p><img src="${url}" alt="${att.name}" style="max-width: 100%; border-radius: 8px;" /></p>`;
        }
      }
    });

    const finalContent = `${editorHtml}${mediaHtml ? `<br/>${mediaHtml}` : ''}`.trim();
    onSave(finalContent);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments(prev => prev.filter(item => item.id !== id));
  };

  return (
    <Modal
      visible={visible}
      animationType='fade'
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            paddingHorizontal: 16,
            paddingVertical: 24,
          }}
          keyboardShouldPersistTaps='handled'
          showsVerticalScrollIndicator={false}
        >
          <View
            className='w-full max-w-md border'
            style={{
              borderRadius: Radius.lg,
              backgroundColor: colors.card || colors.surface,
              borderColor: colors.border,
              padding: layout.paddingHorizontal,
              gap: layout.sectionGap,
            }}
          >
            <View className='flex-row items-center justify-between'>
              <AppText
                variant='bodyLarge'
                color={colors.text}
                className='font-bold'
              >
                Edit Description
              </AppText>
              <TouchableOpacity
                onPress={onClose}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons
                  name='close'
                  size={layout.iconSize}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <RichEditorComponent
              ref={editorRef}
              initialContentHTML={initialDescription || ''}
              placeholder='Enter issue description...'
              onChange={setDraftDescription}
              minHeight={160}
              maxHeight={320}
              showToolbar={true}
              attachments={attachments}
              onAttachmentsChange={setAttachments}
              showAttachmentPicker={false}
              backgroundColor={colors.surface}
              textColor={colors.text}
              placeholderTextColor={colors.textSecondary}
              borderColor={colors.border}
              borderRadius={Radius.md}
              containerStyle={{ gap: layout.sectionGap }}
            />

            <View
              className='flex-row items-center justify-end'
              style={{ gap: layout.elementGap }}
            >
              <TouchableOpacity
                onPress={onClose}
                className='border px-4 py-2'
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: Radius.md,
                }}
              >
                <AppText variant='body' color={colors.textSecondary}>
                  Cancel
                </AppText>
              </TouchableOpacity>
              <PrimaryButton
                title='Update'
                className='px-5 py-2'
                onPress={handleSave}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default PopupModel;