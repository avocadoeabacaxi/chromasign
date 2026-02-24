import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        const accessToken = Deno.env.get("INSTAGRAM_ACCESS_TOKEN");
        const userId = Deno.env.get("INSTAGRAM_USER_ID");

        if (!accessToken || !userId) {
            return Response.json({ 
                error: 'Instagram credentials not configured' 
            }, { status: 500 });
        }

        const response = await fetch(
            `https://graph.instagram.com/${userId}?fields=followers_count,media_count,username&access_token=${accessToken}`
        );

        if (!response.ok) {
            const error = await response.json();
            return Response.json({ error: error.error?.message || 'Instagram API error' }, { status: 500 });
        }

        const data = await response.json();

        return Response.json({
            followers_count: data.followers_count,
            media_count: data.media_count,
            username: data.username
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});