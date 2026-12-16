import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import {
  createGestureController,
  getByGestureTestId,
} from 'react-native-gesture-handler/jest-utils';
import { Easing } from 'react-native-reanimated';

import { Notifier, NotifierRoot } from '../Notifier';
import type { ShowNotificationParams } from '../types';

const PAN_TEST_ID = 'notifier-pan';

let renderer: ReactTestRenderer | undefined;

const settle = async (seconds = 5) => {
  for (let i = 0; i < seconds; i++) {
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
  }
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

const drag = (translationY: number, finish: 'end' | 'cancel' = 'end') => {
  const pan = createGestureController(PAN_TEST_ID);
  act(() => {
    pan.begin();
    pan.activate();
    pan.update({ translationY });
    pan[finish]();
  });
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

describe('NotifierRoot swipe', () => {
  it('builds the pan with the gesture-handler hook API', async () => {
    await show();

    expect(getByGestureTestId(PAN_TEST_ID)).toEqual(
      expect.objectContaining({
        detectorCallbacks: expect.any(Object),
        handlerTag: expect.any(Number),
      })
    );
  });

  it('hides the toast after a swipe up past the threshold', async () => {
    const onHidden = await show();

    drag(-100);
    await settle();

    expect(onHidden).toHaveBeenCalledTimes(1);
  });

  it('lets the toast settle back after a short drag', async () => {
    const onHidden = await show();

    drag(-10);
    await settle();

    expect(onHidden).not.toHaveBeenCalled();

    await act(async () => {
      Notifier.hideNotification();
    });
    await settle();

    expect(onHidden).toHaveBeenCalledTimes(1);
  });

  it('holds the hide timer while the finger is down', async () => {
    const onHidden = await show({ duration: 10000 });
    const pan = createGestureController(PAN_TEST_ID);

    act(() => {
      pan.begin();
      pan.activate();
    });
    await settle(10);

    expect(onHidden).not.toHaveBeenCalled();

    act(() => {
      pan.update({ translationY: -10 });
      pan.end();
    });
    await settle(11);

    expect(onHidden).toHaveBeenCalledTimes(1);
  });

  it('runs the end logic when the system cancels an active swipe', async () => {
    const onHidden = await show();

    drag(-100, 'cancel');
    await settle();

    expect(onHidden).toHaveBeenCalledTimes(1);
  });

  it('ignores the swipe when swipeEnabled is false', async () => {
    const onHidden = await show({ swipeEnabled: false });

    drag(-100);
    await settle();

    expect(onHidden).not.toHaveBeenCalled();
  });
});
