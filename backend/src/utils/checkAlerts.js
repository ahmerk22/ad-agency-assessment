const pool = require("../config/db");

async function createNotification(data) {
    try {
        const result = await pool.query(
            `
      INSERT INTO notifications (
        campaign_id,
        client_id,
        rule_id,
        type,
        severity,
        title,
        message,
        metric_value,
        threshold_value
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING *
      `,
            [
                data.campaignId,
                data.clientId,
                data.ruleId || null,
                data.type,
                data.severity,
                data.title,
                data.message,
                data.metricValue || null,
                data.thresholdValue || null,
            ]
        );

        console.log("✅ Notification saved to DB");

        return result.rows[0];
    } catch (err) {
        console.error("❌ Notification insert failed:", err.message);
    }
}

async function checkCampaignAlerts(campaignId) {
    const result = await pool.query(
        `
            SELECT c.*, r.id AS rule_id,
                   r.ctr_threshold,
                   r.spend_threshold_percent,
                   r.is_active
            FROM campaigns c
                     LEFT JOIN campaign_alert_rules r
                               ON r.campaign_id = c.id
            WHERE c.id = $1
        `,
        [campaignId]
    );

    if (!result.rows.length) return;

    const c = result.rows[0];

    const ctr = c.impressions ? (c.clicks / c.impressions) * 100 : 0;
    const spendPercent = c.budget ? (c.spend / c.budget) * 100 : 0;

    console.log("Checking alerts → CTR:", ctr, "Spend:", spendPercent);

    // 🔴 CTR ALERT
    if (c.ctr_threshold && ctr < c.ctr_threshold) {
        const notification = await createNotification({
            campaignId: c.id,
            clientId: c.client_id,
            ruleId: c.rule_id,
            type: "ctr_drop",
            severity: "high",
            title: "CTR Alert",
            message: `CTR dropped below ${c.ctr_threshold}%`,
            metricValue: ctr,
            thresholdValue: c.ctr_threshold,
        });

        global.io.emit("alert", notification);
    }

    // 🔴 SPEND ALERT
    if (c.spend_threshold_percent && spendPercent > c.spend_threshold_percent) {
        const notification = await createNotification({
            campaignId: c.id,
            clientId: c.client_id,
            ruleId: c.rule_id,
            type: "budget_spike",
            severity: "critical",
            title: "Budget Alert",
            message: `Spend exceeded ${c.spend_threshold_percent}%`,
            metricValue: spendPercent,
            thresholdValue: c.spend_threshold_percent,
        });

        global.io.emit("alert", notification);
    }
}

module.exports = checkCampaignAlerts;