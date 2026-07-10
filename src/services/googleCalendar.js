/**
 * Google Calendar API service
 * All requests are authenticated with the user's access token.
 */

const BASE_URL = 'https://www.googleapis.com/calendar/v3';
const CALENDAR_ID = 'primary';

/** Create a calendar event. Returns the created event object (including id). */
export async function createEvent(accessToken, eventBody) {
  const res = await fetch(
    `${BASE_URL}/calendars/${encodeURIComponent(CALENDAR_ID)}/events`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventBody),
    }
  );

  if (!res.ok) {
    let message = `Calendar API error: ${res.status}`;
    try {
      const text = await res.text();
      try {
        const err = JSON.parse(text);
        message = err?.error?.message || err?.message || message;
      } catch {
        if (text) message = text.slice(0, 200);
      }
    } catch { /* ignore */ }
    throw new Error(message);
  }

  return res.json();
}

/** Delete a calendar event by its event ID. */
export async function deleteEvent(accessToken, eventId) {
  const res = await fetch(
    `${BASE_URL}/calendars/${encodeURIComponent(CALENDAR_ID)}/events/${encodeURIComponent(eventId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  // 204 No Content = success; 404 = already gone — both are fine
  if (!res.ok && res.status !== 404) {
    throw new Error(`Failed to delete event ${eventId}: ${res.status}`);
  }
}


