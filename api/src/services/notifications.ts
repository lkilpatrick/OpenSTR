interface PushPayload {
  token: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

export async function sendPushNotification(payload: PushPayload): Promise<void> {
  // The Flutter app can't receive Expo push notifications (see #48), so this
  // is off unless EXPO_PUSH_ENABLED=true (for an Expo-based client).
  if (process.env.EXPO_PUSH_ENABLED !== 'true') return;

  const message = {
    to: payload.token,
    sound: 'default',
    title: payload.title,
    body: payload.body,
    data: payload.data ?? {},
  };

  const response = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
  });

  if (!response.ok) {
    console.error('Push notification failed:', await response.text());
  }
}
