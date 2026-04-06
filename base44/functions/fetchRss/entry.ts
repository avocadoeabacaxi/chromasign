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

    const buffer = await response.arrayBuffer();

    // Detect encoding from XML declaration
    const sniff = new TextDecoder('utf-8').decode(buffer.slice(0, 200));
    const encMatch = sniff.match(/encoding=["']([^"']+)["']/i);
    const charset = encMatch ? encMatch[1].toLowerCase() : 'utf-8';

    // Decode with correct charset
    let xml;
    try {
      xml = new TextDecoder(charset).decode(buffer);
    } catch {
      xml = new TextDecoder('utf-8').decode(buffer);
    }

    const decodeEntities = (str) => {
      return str
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&#8217;/g, '\u2019')
        .replace(/&#8216;/g, '\u2018')
        .replace(/&#8220;/g, '\u201C')
        .replace(/&#8221;/g, '\u201D')
        .replace(/&#8230;/g, '\u2026')
        .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(parseInt(code)))
        .replace(/&#x([0-9a-fA-F]+);/g, (_, code) => String.fromCodePoint(parseInt(code, 16)))
        .replace(/&nbsp;/g, ' ')
        .trim();
    };

    const items = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match;

    while ((match = itemRegex.exec(xml)) !== null) {
      const item = match[1];

      const getTag = (tag) => {
        const m = item.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>|<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
        return m ? (m[1] || m[2] || '').trim() : '';
      };

      const title = decodeEntities(getTag('title'));
      const rawDesc = getTag('description');
      const link = getTag('link') || '';
      const pubDate = getTag('pubDate');

      let image = '';
      const mediaContent = item.match(/<media:content[^>]+url=["']([^"']+)["']/i);
      const enclosure = item.match(/<enclosure[^>]+url=["']([^"']+)["'][^>]+type=["']image/i);
      const imgInDesc = rawDesc.match(/<img[^>]+src=["']([^"']+)["']/i);

      if (mediaContent) image = mediaContent[1];
      else if (enclosure) image = enclosure[1];
      else if (imgInDesc) image = imgInDesc[1];

      const cleanDesc = decodeEntities(rawDesc.replace(/<[^>]+>/g, '').trim()).slice(0, 250);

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