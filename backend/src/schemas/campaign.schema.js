const { z } = require('zod');

const baseCampaignBody = z.object({
    client_id: z.string().uuid('client_id must be a valid UUID'),
    name: z.string().min(2, 'Campaign name is required').max(200),
    status: z.enum(['draft', 'active', 'paused', 'completed', 'archived']),
    objective: z.enum(['awareness', 'consideration', 'conversion']),
    platform: z.string().min(2).max(50),
    budget: z.number().nonnegative(),
    spend: z.number().nonnegative().optional().default(0),
    impressions: z.number().int().nonnegative().optional().default(0),
    clicks: z.number().int().nonnegative().optional().default(0),
    conversions: z.number().int().nonnegative().optional().default(0),
    revenue: z.number().nonnegative().optional().default(0),
    start_date: z.string().optional(),
    end_date: z.string().optional(),
});

const createCampaignSchema = z.object({
    body: baseCampaignBody,
    params: z.object({}).optional(),
    query: z.object({}).optional(),
});

const updateCampaignSchema = z.object({
    body: baseCampaignBody.partial(),
    params: z.object({
        id: z.string().uuid('Campaign id must be a valid UUID'),
    }),
    query: z.object({}).optional(),
});

const campaignIdSchema = z.object({
    body: z.object({}).optional(),
    params: z.object({
        id: z.string().uuid('Campaign id must be a valid UUID'),
    }),
    query: z.object({}).optional(),
});

module.exports = {
    createCampaignSchema,
    updateCampaignSchema,
    campaignIdSchema,
};