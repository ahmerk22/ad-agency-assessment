# Q1 — Debug Express API: Fix bugs and SQL injection

app.get("/campaigns/:id", async (req, res) => {
  const id = req.params.id;
  const result = await pool.query(`SELECT * FROM campaigns WHERE id = '${id}'`);
  res.json(result.rows[0]);
});

# Problems found
# 1. SQL injection vulnerability due to string interpolation
# 2. Missing 404 handling when campaign does not exist
# 3. Missing soft delete filter (deleted_at IS NULL)
# 4. Missing try/catch error handling

# Fixed Version:
const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.get("/campaigns/:id", async (req, res, next) => {
try {
const { id } = req.params;

    const result = await pool.query(
      `
      SELECT *
      FROM campaigns
      WHERE id = $1
        AND deleted_at IS NULL
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Campaign not found" });
    }

    return res.json(result.rows[0]);
} catch (error) {
next(error);
}
});

module.exports = router;

# Fix summary:
# Replaced unsafe string SQL with parameterized query
# Added 404 response for missing campaign
# Excluded soft-deleted rows
# Added proper error handling