import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { LINE_END_INSET } from '../chartPosition';
import { ChartScrubber } from '../ChartScrubber';

const HOUR = 60 * 60 * 1000;
const points = [
  { timestamp: 1 * HOUR, price: 100 },
  { timestamp: 2 * HOUR, price: 120 },
  { timestamp: 3 * HOUR, price: 110 },
];
const bounds = { low: 98, high: 122 };
/** Puts the three points 0, 100 and 200 from the left edge. */
const WIDTH = 200 + LINE_END_INSET;

const renderScrubber = (shownPoints = points) => {
  return render(
    <ChartScrubber points={shownPoints} bounds={bounds} range="1D" width={WIDTH}>
      <Text>The chart</Text>
    </ChartScrubber>,
  );
};

const getTouchArea = () => screen.getByLabelText('Price history');
const touchAt = (locationX: number) => ({ nativeEvent: { locationX } });
const screenReaderAction = (actionName: string) => ({ nativeEvent: { actionName } });

describe('ChartScrubber', () => {
  it('shows the chart and no price until it is touched', async () => {
    await renderScrubber();

    expect(screen.getByText('The chart')).toBeTruthy();
    expect(screen.queryByText('$110.00')).toBeNull();
    expect(getTouchArea().props['aria-valuetext']).toBe('$110.00, Now');
  });

  it('shows the price of the point nearest to the finger, and follows it', async () => {
    await renderScrubber();

    await fireEvent(getTouchArea(), 'responderGrant', touchAt(90));
    expect(screen.getByText('$120.00')).toBeTruthy();

    await fireEvent(getTouchArea(), 'responderMove', touchAt(12));
    expect(screen.getByText('$100.00')).toBeTruthy();
    expect(screen.queryByText('$120.00')).toBeNull();
  });

  it('calls the last point "Now"', async () => {
    await renderScrubber();

    await fireEvent(getTouchArea(), 'responderGrant', touchAt(500));

    expect(screen.getByText('$110.00')).toBeTruthy();
    expect(screen.getByText('Now')).toBeTruthy();
  });

  it('keeps the price on screen after the finger lifts', async () => {
    await renderScrubber();

    await fireEvent(getTouchArea(), 'responderGrant', touchAt(90));
    await fireEvent(getTouchArea(), 'responderRelease');

    expect(screen.getByText('$120.00')).toBeTruthy();
    expect(getTouchArea().props['aria-valuetext']).not.toContain('Now');
  });

  it('goes back to the latest price when the finger lifts at the right end', async () => {
    await renderScrubber();

    await fireEvent(getTouchArea(), 'responderGrant', touchAt(90));
    await fireEvent(getTouchArea(), 'responderMove', touchAt(205));
    expect(screen.getByText('Now')).toBeTruthy();

    await fireEvent(getTouchArea(), 'responderRelease');

    expect(screen.queryByText('Now')).toBeNull();
    expect(getTouchArea().props['aria-valuetext']).toBe('$110.00, Now');
  });

  it('also goes back when the finger lifts anywhere over the resting handle', async () => {
    // 21 points, 10 apart. The resting handle covers 174 to 206, so it starts above $117.00.
    const closePoints = Array.from({ length: 21 }, (_, index) => ({
      timestamp: index * HOUR,
      price: 100 + index,
    }));
    await renderScrubber(closePoints);

    await fireEvent(getTouchArea(), 'responderGrant', touchAt(180));
    expect(screen.getByText('$118.00')).toBeTruthy();
    await fireEvent(getTouchArea(), 'responderRelease');
    expect(screen.queryByText('$118.00')).toBeNull();

    await fireEvent(getTouchArea(), 'responderGrant', touchAt(160));
    await fireEvent(getTouchArea(), 'responderRelease');
    expect(screen.getByText('$116.00')).toBeTruthy();
  });

  it('forgets the selected point when another range is shown', async () => {
    const { rerender } = await renderScrubber();
    await fireEvent(getTouchArea(), 'responderGrant', touchAt(90));
    await fireEvent(getTouchArea(), 'responderRelease');

    await rerender(
      <ChartScrubber points={points} bounds={bounds} range="1W" width={WIDTH}>
        <Text>The chart</Text>
      </ChartScrubber>,
    );

    expect(screen.queryByText('$120.00')).toBeNull();
    expect(getTouchArea().props['aria-valuetext']).toBe('$110.00, Now');
  });

  it('keeps working when the selected point is gone after new prices load', async () => {
    const { rerender } = await renderScrubber();
    await fireEvent(getTouchArea(), 'responderGrant', touchAt(500));

    await rerender(
      <ChartScrubber points={points.slice(0, 2)} bounds={bounds} range="1D" width={WIDTH}>
        <Text>The chart</Text>
      </ChartScrubber>,
    );

    expect(screen.getByText('$120.00')).toBeTruthy();
    expect(screen.getByText('Now')).toBeTruthy();
  });

  it('lets a screen reader step back through the prices and return to "Now"', async () => {
    await renderScrubber();

    await fireEvent(getTouchArea(), 'accessibilityAction', screenReaderAction('decrement'));
    expect(screen.getByText('$120.00')).toBeTruthy();

    await fireEvent(getTouchArea(), 'accessibilityAction', screenReaderAction('increment'));
    expect(screen.queryByText('$120.00')).toBeNull();
    expect(getTouchArea().props['aria-valuetext']).toBe('$110.00, Now');
  });
});
