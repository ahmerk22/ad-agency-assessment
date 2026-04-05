const pool = require("../config/db");
const checkCampaignAlerts = require("../utils/checkAlerts");

async function getCampaigns(req, res, next) {
    try {
        const { page = 1, limit = 10, status, sort_by = "created_at", order = "desc" } = req.query;
        const offset = (Number(page) - 1) * Number(limit);

        const allowedSort = ["created_at", "name", "budget", "spend", "clicks", "impressions"];
        const allowedOrder = ["asc", "desc"];

        const finalSort = allowedSort.includes(sort_by) ? sort_by : "created_at";
        const finalOrder = allowedOrder.includes(order.toLowerCase()) ? order.toUpperCase() : "DESC";

        const values = [];
        let whereClause = `WHERE c.deleted_at IS NULL`;

        if (status) {
            values.push(status);
            whereClause += ` AND c.status = $${values.length}`;
        }

        values.push(limit);
        values.push(offset);

        const query = `
            SELECT
                c.*,
                cl.name AS client_name
            FROM campaigns c
                     JOIN clients cl ON cl.id = c.client_id
                ${whereClause}
            ORDER BY c.${finalSort} ${finalOrder}
                LIMIT $${values.length - 1}
            OFFSET $${values.length}
        `;

        const result = await pool.query(query, values);
        res.json(result.rows);
    } catch (error) {
        next(error);
    }
}

async function getCampaignById(req, res, next) {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `
                SELECT c.*, cl.name AS client_name
                FROM campaigns c
                         JOIN clients cl ON cl.id = c.client_id
                WHERE c.id = $1
                  AND c.deleted_at IS NULL
            `,
            [id]
        );

        if (!result.rows.length) {
            return res.status(404).json({ error: "Campaign not found" });
        }

        return res.json(result.rows[0]);
    } catch (error) {
        next(error);
    }
}

async function createCampaign(req, res, next) {
    try {
        const {
            client_id,
            name,
            status,
            objective,
            platform,
            budget,
            spend,
            impressions,
            clicks,
            conversions,
            revenue,
            start_date,
            end_date,
        } = req.body;

        const result = await pool.query(
            `
                INSERT INTO campaigns (
                    client_id,
                    name,
                    status,
                    objective,
                    platform,
                    budget,
                    spend,
                    impressions,
                    clicks,
                    conversions,
                    revenue,
                    start_date,
                    end_date,
                    created_by,
                    updated_by
                )
                VALUES (
                           $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$14
                       )
                    RETURNING *
            `,
            [
                client_id,
                name,
                status,
                objective,
                platform,
                budget,
                spend ?? 0,
                impressions ?? 0,
                clicks ?? 0,
                conversions ?? 0,
                revenue ?? 0,
                start_date || null,
                end_date || null,
                req.user?.sub || null,
            ]
        );

        await pool.query(
            `
                INSERT INTO campaign_alert_rules (
                    campaign_id,
                    ctr_threshold,
                    spend_threshold_percent,
                    is_active
                )
                VALUES ($1, 1.00, 90.00, TRUE)
                    ON CONFLICT (campaign_id) DO NOTHING
            `,
            [result.rows[0].id]
        );

        return res.status(201).json(result.rows[0]);
    } catch (error) {
        next(error);
    }
}

async function updateCampaign(req, res, next) {
    try {
        const { id } = req.params;
        const updates = req.body;

        const existing = await pool.query(
            `SELECT * FROM campaigns WHERE id = $1 AND deleted_at IS NULL`,
            [id]
        );

        if (!existing.rows.length) {
            return res.status(404).json({ error: "Campaign not found" });
        }

        const current = existing.rows[0];
        const merged = { ...current, ...updates };

        const result = await pool.query(
            `
                UPDATE campaigns
                SET
                    client_id = $1,
                    name = $2,
                    status = $3,
                    objective = $4,
                    platform = $5,
                    budget = $6,
                    spend = $7,
                    impressions = $8,
                    clicks = $9,
                    conversions = $10,
                    revenue = $11,
                    start_date = $12,
                    end_date = $13,
                    updated_by = $14
                WHERE id = $15
                    RETURNING *
            `,
            [
                merged.client_id,
                merged.name,
                merged.status,
                merged.objective,
                merged.platform,
                merged.budget,
                merged.spend,
                merged.impressions,
                merged.clicks,
                merged.conversions,
                merged.revenue,
                merged.start_date,
                merged.end_date,
                req.user?.sub || null,
                id,
            ]
        );

        await checkCampaignAlerts(id);

        return res.json(result.rows[0]);
    } catch (error) {
        next(error);
    }
}

async function softDeleteCampaign(req, res, next) {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `
                UPDATE campaigns
                SET deleted_at = NOW(), updated_by = $2
                WHERE id = $1
                  AND deleted_at IS NULL
                    RETURNING *
            `,
            [id, req.user?.sub || null]
        );

        if (!result.rows.length) {
            return res.status(404).json({ error: "Campaign not found or already deleted" });
        }

        return res.json({ message: "Campaign soft-deleted successfully" });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getCampaigns,
    getCampaignById,
    createCampaign,
    updateCampaign,
    softDeleteCampaign,
};