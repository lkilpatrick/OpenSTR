import { sendPushNotification } from './notifications';

const payload = { token: 'ExponentPushToken[x]', title: 'New clean', body: 'Tomorrow at 11' };

describe('sendPushNotification', () => {
  const realFetch = global.fetch;
  afterEach(() => {
    global.fetch = realFetch;
    delete process.env.EXPO_PUSH_ENABLED;
  });

  it('sends nothing unless EXPO_PUSH_ENABLED is true', async () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
    await sendPushNotification(payload);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('calls the Expo push service when enabled', async () => {
    process.env.EXPO_PUSH_ENABLED = 'true';
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock as unknown as typeof fetch;
    await sendPushNotification(payload);
    expect(fetchMock).toHaveBeenCalledWith('https://exp.host/--/api/v2/push/send', expect.anything());
  });
});
