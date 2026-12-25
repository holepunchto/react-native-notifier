import { Children, isValidElement } from 'react';
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { FullWindowOverlay } from 'react-native-screens';
import { NotifierWrapper } from '../NotifierWrapper';

jest.mock('../Notifier', () => ({ NotifierRoot: () => null }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

type OverlayElement = ReactElement<ComponentProps<typeof FullWindowOverlay>>;

const isOverlay = (node: ReactNode): node is OverlayElement =>
  isValidElement(node) && node.type === FullWindowOverlay;

it('keeps the app reachable for accessibility behind the iOS overlay', () => {
  const wrapper = NotifierWrapper({ children: null });
  const overlay = Children.toArray(wrapper.props.children).find(isOverlay);

  expect(overlay?.props.unstable_accessibilityContainerViewIsModal).toBe(false);
});
