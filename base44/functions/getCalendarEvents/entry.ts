import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googlecalendar');

    const now = new Date();
    const threeDaysLater = new Date(now.getTime() + (3 * 24 * 60 * 60 * 1000));

    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${now.toISOString()}&timeMax=${threeDaysLater.toISOString()}&orderBy=startTime&singleEvents=true`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('Google Calendar API error:', response.status, errorBody);
      return Response.json({ error: 'Failed to fetch events', status: response.status, details: errorBody }, { status: response.status });
    }

    const data = await response.json();
    
    return Response.json({ events: data.items || [] });
  } catch (error) {
    console.error('getCalendarEvents error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});