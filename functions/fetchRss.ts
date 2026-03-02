import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { url } = await req.json();

    if (!url) {
      return Response.json({ error: 'URL is required' }, { status: 400 });
    }

    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 RSS Reader' }
    });

    if (!response.ok) {
      return Response.json({ error: 'Failed to fetch RSS' }, { status: 500 });
    }

    const xml = await response.text();

    // Parse RSS items
    const items = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match;

    while ((match = itemRegex.exec(xml)) !== null) {
      const item = match[1];

      const getTag = (tag) => {
        const m = item.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>|<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
        return m ? (m[1] || m[2] || '').trim() : '';
      };

      const title = getTag('title');
      const description = getTag('description');
      const link = getTag('link') || '';
      const pubDate = getTag('pubDate');

      // Try to get image from media:content, enclosure, or from description HTML
      let image = '';
      const mediaContent = item.match(/<media:content[^>]+url=["']([^"']+)["']/i);
      const enclosure = item.match(/<enclosure[^>]+url=["']([^"']+)["'][^>]+type=["']image/i);
      const imgInDesc = description.match(/<img[^>]+src=["']([^"']+)["']/i);

      if (mediaContent) image = mediaContent[1];
      else if (enclosure) enclosure[1];
      else if (imgInDesc) image = imgInDesc[1];

      // Clean HTML from description
      const cleanDesc = description.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#\d+;/g, '').trim().slice(0, 200);

      if (title) {
        items.push({ title, description: cleanDesc, link, pubDate, image });
      }

      if (items.length >= 20) break;
    }

    return Response.json({ items });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});