import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        const username = Deno.env.get("INSTAGRAM_USERNAME") || "instagram";

        const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
            prompt: `Busque informações do perfil público do Instagram @${username}. Retorne APENAS números reais e atualizados do perfil.`,
            add_context_from_internet: true,
            response_json_schema: {
                type: "object",
                properties: {
                    followers_count: { type: "number" },
                    media_count: { type: "number" },
                    username: { type: "string" }
                }
            }
        });

        return Response.json({
            followers_count: result.followers_count || 0,
            media_count: result.media_count || 0,
            username: result.username || username
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});