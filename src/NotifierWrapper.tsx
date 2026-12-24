import React from 'react';
import { Platform } from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';
import { NotifierRoot } from './Notifier';
import type { ShowNotificationParams } from './types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface NotifierWrapperProps extends ShowNotificationParams {
  children: React.ReactNode;
}

export const NotifierWrapper = ({
  children,
  ...defaultParams
}: NotifierWrapperProps) => {
  const { top } = useSafeAreaInsets();
  const notifier = <NotifierRoot {...defaultParams} top={top} />;
  return (
    <>
      {children}
      {Platform.OS === 'ios' ? (
        <FullWindowOverlay unstable_accessibilityContainerViewIsModal={false}>
          {notifier}
        </FullWindowOverlay>
      ) : (
        notifier
      )}
    </>
  );
};
