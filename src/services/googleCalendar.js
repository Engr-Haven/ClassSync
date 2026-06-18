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
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Calendar API error: ${res.status}`);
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

/** List events (used to verify sync). */
export async function listEvents(accessToken, maxResults = 50) {
  const res = await fetch(
    `${BASE_URL}/calendars/${encodeURIComponent(CALENDAR_ID)}/events?maxResults=${maxResults}&orderBy=startTime&singleEvents=true`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) throw new Error(`Failed to list events: ${res.status}`);
  return res.json();
}
