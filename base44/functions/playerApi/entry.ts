// Public API for the digital signage Player.
// Does NOT require user authentication — uses service role.
// All operations are scoped by pairing_code or screen_id.

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const svc = base44.asServiceRole;

    const body = await req.json().catch(() => ({}));
    const action = body.action;

    if (!action) {
      return Response.json({ error: 'Missing action' }, { status: 400 });
    }

    // Pair by code → returns the screen
    if (action === 'pair') {
      const code = String(body.code || '').toUpperCase();
      if (!code) return Response.json({ error: 'Missing code' }, { status: 400 });

      const screens = await svc.entities.Screen.filter({ pairing_code: code });
      if (!screens.length) {
        return Response.json({ error: 'invalid_code' }, { status: 404 });
      }
      const screen = screens[0];
      await svc.entities.Screen.update(screen.id, {
        status: 'online',
        last_connection: new Date().toISOString(),
      });
      return Response.json({ screen });
    }

    // Get the latest screen state by id
    if (action === 'getScreen') {
      const id = body.screen_id;
      if (!id) return Response.json({ error: 'Missing screen_id' }, { status: 400 });
      const screens = await svc.entities.Screen.filter({ id });
      if (!screens.length) return Response.json({ error: 'not_found' }, { status: 404 });
      return Response.json({ screen: screens[0] });
    }

    // Heartbeat — keep screen online
    if (action === 'heartbeat') {
      const id = body.screen_id;
      if (!id) return Response.json({ error: 'Missing screen_id' }, { status: 400 });
      await svc.entities.Screen.update(id, {
        status: 'online',
        last_connection: new Date().toISOString(),
      });
      return Response.json({ ok: true });
    }

    // Mark screen offline
    if (action === 'offline') {
      const id = body.screen_id;
      if (!id) return Response.json({ error: 'Missing screen_id' }, { status: 400 });
      await svc.entities.Screen.update(id, { status: 'offline' });
      return Response.json({ ok: true });
    }

    // Load playlist items + their contents in a single call
    if (action === 'getPlaylist') {
      const playlistId = body.playlist_id;
      if (!playlistId) return Response.json({ error: 'Missing playlist_id' }, { status: 400 });

      const items = await svc.entities.PlaylistItem.filter({ playlist_id: playlistId });
      const sorted = items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

      const contentIds = [...new Set(sorted.map((i) => i.content_id).filter(Boolean))];
      const contents = contentIds.length
        ? await svc.entities.Content.filter({ id: { $in: contentIds } })
        : [];
      const contentMap = Object.fromEntries(contents.map((c) => [c.id, c]));

      const itemsWithContent = sorted.map((item) => ({
        ...item,
        content: contentMap[item.content_id] || null,
      }));

      return Response.json({ items: itemsWithContent });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});