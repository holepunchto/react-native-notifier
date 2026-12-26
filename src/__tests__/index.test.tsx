import 'react-native-gesture-handler/jestSetup';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Easing } from 'react-native-reanimated';

import { Notifier, NotifierRoot } from '../Notifier';
import type { ShowNotificationParams } from '../types';

jest.mock('react-native-worklets', () =>
  require('react-native-worklets/src/mock')
);

let renderer: ReactTestRenderer | undefined;

const settle = async () => {
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
};

const show = async (params: ShowNotificationParams = {}) => {
  const onHidden = jest.fn();
  await act(async () => {
    renderer = create(<NotifierRoot />);
  });
  await act(async () => {
    Notifier.showNotification({
      title: 'Title',
      duration: 0,
      onHidden,
      ...params,
    });
  });
  await settle();
  return onHidden;
};

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(async () => {
  await act(async () => {
    renderer?.unmount();
  });
  renderer = undefined;
  jest.useRealTimers();
});

describe('NotifierRoot animation', () => {
  it('shows and hides with the default easing when none is given', async () => {
    const onShown = jest.fn();
    const onHidden = await show({ onShown });

    expect(onShown).toHaveBeenCalledTimes(1);

    await act(async () => {
      Notifier.hideNotification();
    });
    await settle();

    expect(onHidden).toHaveBeenCalledTimes(1);
  });

  it('hides with the default easing when only showEasing is given', async () => {
    const onHidden = await show({ showEasing: Easing.linear });

    await act(async () => {
      Notifier.hideNotification();
    });
    await settle();

    expect(onHidden).toHaveBeenCalledTimes(1);
  });
});
