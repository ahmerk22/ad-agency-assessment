INSERT INTO users (email, password_hash, full_name, role)
VALUES (
           'admin@agency.com',
           '$2b$10$d6Ez1TskfDTJZgFsjN.TJuAi0Dfli67LNWFiFARAnMApCq/XKJUnu',
           'Admin User',
           'admin'
       );

INSERT INTO clients (name, industry, website, contact_name, contact_email)
VALUES
    ('Lumiere Skincare', 'Beauty', 'https://lumiere.example.com', 'Sara Khan', 'sara@lumiere.com'),
    ('Nova Fitness', 'Fitness', 'https://nova.example.com', 'Ali Ahmed', 'ali@nova.com');

INSERT INTO campaigns (
    client_id, name, status, objective, platform, budget, spend, impressions, clicks, conversions, revenue
)
SELECT
    c.id,
    'Lumiere Summer Launch',
    'active',
    'conversion',
    'Meta Ads',
    50000,
    32450,
    2400000,
    48000,
    1200,
    95000
FROM clients c
WHERE c.name = 'Lumiere Skincare';

INSERT INTO campaigns (
    client_id, name, status, objective, platform, budget, spend, impressions, clicks, conversions, revenue
)
SELECT
    c.id,
    'Nova New Year Push',
    'active',
    'awareness',
    'Google Ads',
    30000,
    18100,
    1200000,
    21000,
    430,
    41000
FROM clients c
WHERE c.name = 'Nova Fitness';