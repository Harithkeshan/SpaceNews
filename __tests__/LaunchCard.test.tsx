import React from 'react';
import {act, fireEvent, screen, waitFor} from '@testing-library/react-native';
import {LaunchCard} from '../src/features/launches/components/LaunchCard';
import {deferred, fakeNetwork, requested} from '../test-utils/fakeNetwork';
import {renderWithProviders} from '../test-utils/renderWithProviders';

// "Now" is fixed, so the countdown numbers can be exact.
const NOW = new Date('2026-12-04T10:00:00Z');

const launch = (overrides: Record<string, unknown> = {}) => ({
  id: 'abc',
  name: 'Falcon 9 Block 5 | CHORUS',
  // 2 days, 4 hours, 12 minutes and 9 seconds after NOW.
  net: '2026-12-06T14:12:09Z',
  status: {name: 'Go for Launch', abbrev: 'Go'},
  lsp_name: 'SpaceX',
  mission_type: 'Earth Science',
  location: 'Cape Canaveral SFS, FL, USA',
  pad: 'Space Launch Complex 40',
  image: null,
  ...overrides,
});

const reply = (...launches: unknown[]) => ({body: {results: launches}});

describe('LaunchCard', () => {
  beforeEach(() => {
    jest.useFakeTimers({now: NOW});
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows a placeholder while the launch is loading', async () => {
    const pending = deferred<ReturnType<typeof reply>>();
    fakeNetwork([[/launch\/upcoming/, () => pending.promise]]);
    renderWithProviders(<LaunchCard />);

    expect(screen.getByTestId('launch-loading')).toBeOnTheScreen();
    pending.resolve(reply(launch()));
    expect(await screen.findByText('NEXT LAUNCH')).toBeOnTheScreen();
    expect(screen.queryByTestId('launch-loading')).not.toBeOnTheScreen();
  });

  it('shows the mission, provider, place, status and the time left', async () => {
    const network = fakeNetwork([[/launch\/upcoming/, () => reply(launch())]]);
    renderWithProviders(<LaunchCard />);

    expect(await screen.findByText('Falcon 9 Block 5 | CHORUS')).toBeOnTheScreen();
    expect(screen.getByText('SpaceX · Earth Science')).toBeOnTheScreen();
    expect(screen.getByText('Cape Canaveral SFS, FL, USA')).toBeOnTheScreen();
    expect(screen.getByText('Go')).toBeOnTheScreen();

    ['DAYS', 'HRS', 'MIN', 'SEC'].forEach(label =>
      expect(screen.getByText(label)).toBeOnTheScreen(),
    );
    expect(screen.getByText('02')).toBeOnTheScreen();
    expect(screen.getByText('04')).toBeOnTheScreen();
    expect(screen.getByText('12')).toBeOnTheScreen();
    expect(screen.getByText('09')).toBeOnTheScreen();

    // One request for one launch: the API only allows about 15 an hour.
    const calls = requested(network, /launch\/upcoming/);
    expect(calls).toHaveLength(1);
    expect(calls[0].searchParams.get('limit')).toBe('1');
  });

  it('counts down every second without asking the server again', async () => {
    const network = fakeNetwork([[/launch\/upcoming/, () => reply(launch())]]);
    renderWithProviders(<LaunchCard />);
    await screen.findByText('NEXT LAUNCH');
    expect(screen.getByText('09')).toBeOnTheScreen();

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByText('08')).toBeOnTheScreen();

    await act(async () => {
      jest.advanceTimersByTime(8000);
    });
    expect(screen.getByText('00')).toBeOnTheScreen();
    expect(requested(network, /launch\/upcoming/)).toHaveLength(1);
  });

  it('rolls over to the next minute when the seconds run out', async () => {
    fakeNetwork([[/launch\/upcoming/, () => reply(launch({net: '2026-12-04T10:01:00Z'}))]]);
    renderWithProviders(<LaunchCard />);
    await screen.findByText('NEXT LAUNCH');
    expect(screen.getByTestId('launch-min')).toHaveTextContent('01');

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByTestId('launch-min')).toHaveTextContent('00');
    expect(screen.getByTestId('launch-sec')).toHaveTextContent('59');
  });

  it('says the launch window is open when the time has come, instead of showing zeros', async () => {
    fakeNetwork([[/launch\/upcoming/, () => reply(launch({net: '2026-12-04T09:00:00Z'}))]]);
    renderWithProviders(<LaunchCard />);

    expect(await screen.findByText('The launch window is open')).toBeOnTheScreen();
    expect(screen.queryByText('DAYS')).not.toBeOnTheScreen();
  });

  it('describes the countdown for screen readers', async () => {
    fakeNetwork([[/launch\/upcoming/, () => reply(launch())]]);
    renderWithProviders(<LaunchCard />);
    await screen.findByText('NEXT LAUNCH');

    expect(
      screen.getByLabelText(
        'Next launch: Falcon 9 Block 5 | CHORUS, in 2 days, 4 hours and 12 minutes.',
      ),
    ).toBeOnTheScreen();
  });

  it('leaves out the parts the API did not give', async () => {
    fakeNetwork([
      [/launch\/upcoming/, () => reply(launch({lsp_name: null, mission_type: null, location: null}))],
    ]);
    renderWithProviders(<LaunchCard />);

    expect(await screen.findByText('Falcon 9 Block 5 | CHORUS')).toBeOnTheScreen();
    expect(screen.queryByText('SpaceX · Earth Science')).not.toBeOnTheScreen();
    expect(screen.queryByText('Cape Canaveral SFS, FL, USA')).not.toBeOnTheScreen();
  });

  it('shows nothing at all when there is no upcoming launch', async () => {
    const network = fakeNetwork([[/launch\/upcoming/, () => reply()]]);
    renderWithProviders(<LaunchCard />);

    await waitFor(() =>
      expect(screen.queryByTestId('launch-loading')).not.toBeOnTheScreen(),
    );
    expect(requested(network, /launch\/upcoming/)).toHaveLength(1);
    expect(screen.queryByText('NEXT LAUNCH')).not.toBeOnTheScreen();
  });

  it('shows nothing when the launch time is not a real date', async () => {
    fakeNetwork([[/launch\/upcoming/, () => reply(launch({net: 'soon'}))]]);
    renderWithProviders(<LaunchCard />);

    await waitFor(() =>
      expect(screen.queryByTestId('launch-loading')).not.toBeOnTheScreen(),
    );
    expect(screen.queryByText('NEXT LAUNCH')).not.toBeOnTheScreen();
    expect(screen.queryByText(/NaN/)).not.toBeOnTheScreen();
  });

  it('says so, with a Retry button, when the launch cannot be loaded', async () => {
    fakeNetwork([[/launch\/upcoming/, () => ({status: 429, body: {detail: 'Request was throttled.'}})]]);
    renderWithProviders(<LaunchCard />);
    expect(await screen.findByText("Couldn't load the next launch.")).toBeOnTheScreen();

    fakeNetwork([[/launch\/upcoming/, () => reply(launch())]]);
    fireEvent.press(screen.getByLabelText('Try loading the next launch again'));

    expect(await screen.findByText('NEXT LAUNCH')).toBeOnTheScreen();
    expect(screen.queryByText("Couldn't load the next launch.")).not.toBeOnTheScreen();
  });
});
