const express = require("express");
const router = express.Router();
const pool = require("../backend/src/config/db");

// GET all clients
router.get("/clients", async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT * FROM clients WHERE deleted_at IS NULL ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

// GET one client
router.get("/clients/:id", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT * FROM clients WHERE id = $1 AND deleted_at IS NULL`,
      [req.params.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: "Client not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// POST create client
router.post("/clients", async (req, res, next) => {
  try {
    const { name, industry, website, contact_name, contact_email } = req.body;

    const result = await pool.query(
      `
INSERT INTO clients (name, industry, website, contact_name, contact_email)
VALUES ($1, $2, $3, $4, $5)
RETURNING *
`,
      [name, industry, website, contact_name, contact_email]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// PUT update client
router.put("/clients/:id", async (req, res, next) => {
  try {
    const { name, industry, website, contact_name, contact_email } = req.body;

    const result = await pool.query(
      `
UPDATE clients
SET name = $1,
    industry = $2,
    website = $3,
    contact_name = $4,
    contact_email = $5,
    updated_at = NOW()
WHERE id = $6
AND deleted_at IS NULL
RETURNING *
`,
      [name, industry, website, contact_name, contact_email, req.params.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: "Client not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// DELETE soft delete client
router.delete("/clients/:id", async (req, res, next) => {
  try {
    const result = await pool.query(
      `
UPDATE clients
SET deleted_at = NOW()
WHERE id = $1
AND deleted_at IS NULL
RETURNING *
`,
      [req.params.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: "Client not found" });
    }

    res.json({ message: "Client soft-deleted successfully" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;