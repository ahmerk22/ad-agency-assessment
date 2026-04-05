WITH campaign_roas AS (
    SELECT
        cl.id AS client_id,
        cl.name AS client_name,
        c.id AS campaign_id,
        c.name AS campaign_name,
        SUM(m.revenue) AS total_revenue,
        SUM(m.spend) AS total_spend,
        CASE
            WHEN SUM(m.spend) = 0 THEN 0
            ELSE ROUND(SUM(m.revenue) / SUM(m.spend), 2)
            END AS roas
    FROM campaign_daily_metrics m
             JOIN campaigns c
                  ON c.id = m.campaign_id
             JOIN clients cl
                  ON cl.id = c.client_id
    WHERE m.metric_date >= CURRENT_DATE - INTERVAL '30 days'
    AND c.deleted_at IS NULL
    AND cl.deleted_at IS NULL
GROUP BY cl.id, cl.name, c.id, c.name
    ),
    ranked_campaigns AS (
SELECT
    *,
    ROW_NUMBER() OVER (
    PARTITION BY client_id
    ORDER BY roas DESC, total_revenue DESC
    ) AS rank_num
FROM campaign_roas
    )
SELECT
    client_name,
    campaign_name,
    total_revenue,
    total_spend,
    roas
FROM ranked_campaigns
WHERE rank_num <= 5
ORDER BY client_name, rank_num;