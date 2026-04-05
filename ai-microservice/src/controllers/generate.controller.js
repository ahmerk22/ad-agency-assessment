const OpenAI = require("openai");

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

async function generateCopy(req, res) {
    try {
        const { product, tone, platform, word_limit = 120 } = req.body;

        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        const prompt = `
You are an advertising copywriter.
Create ad copy for:
- Product: ${product}
- Tone: ${tone}
- Platform: ${platform}
- Word limit: ${word_limit}

Return:
1. Headline
2. Body
3. CTA
`;

        const stream = await client.chat.completions.create({
            model: process.env.MODEL_NAME || "gpt-4.1-mini",
            messages: [{ role: "user", content: prompt }],
            stream: true,
        });

        let fullText = "";

        for await (const chunk of stream) {
            const text = chunk.choices?.[0]?.delta?.content || "";
            if (text) {
                fullText += text;
                res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
            }
        }

        res.write(`data: ${JSON.stringify({ done: true, fullText })}\n\n`);
        res.end();
    } catch (error) {
        console.error("generateCopy error:", error.message);
        res.write(`data: ${JSON.stringify({ error: "Streaming failed" })}\n\n`);
        res.end();
    }
}

async function generateSocial(req, res) {
    try {
        const { platform, campaign_goal, brand_voice } = req.body;

        const prompt = `
Generate 5 social media caption options for:
- Platform: ${platform}
- Campaign goal: ${campaign_goal}
- Brand voice: ${brand_voice}
`;

        const response = await client.chat.completions.create({
            model: process.env.MODEL_NAME || "gpt-4.1-mini",
            messages: [{ role: "user", content: prompt }],
        });

        res.json({
            captions: response.choices[0].message.content,
        });
    } catch (error) {
        console.error("generateSocial error:", error.message);
        res.status(500).json({ error: "Failed to generate social captions" });
    }
}

async function generateHashtags(req, res) {
    try {
        const { content, industry } = req.body;

        const prompt = `
Generate 10 relevant hashtags for:
- Content: ${content}
- Industry: ${industry}
`;

        const response = await client.chat.completions.create({
            model: process.env.MODEL_NAME || "gpt-4.1-mini",
            messages: [{ role: "user", content: prompt }],
        });

        res.json({
            hashtags: response.choices[0].message.content,
        });
    } catch (error) {
        console.error("generateHashtags error:", error.message);
        res.status(500).json({ error: "Failed to generate hashtags" });
    }
}

module.exports = {
    generateCopy,
    generateSocial,
    generateHashtags,
};