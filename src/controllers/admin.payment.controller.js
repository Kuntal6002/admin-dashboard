import pool from "../db/index.js";

export const listPayments = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const status = req.query.status;

  const offset = (page - 1) * limit;

  let query = `
    SELECT
      p.id,
      p.amount,
      p.currency,
      p.status,
      p.created_at,
      u.email AS user_email
    FROM payments p
    JOIN users u ON u.id = p.user_id
    WHERE 1 = 1
  `;

  const values = [];
  let idx = 1;

  if (status) {
    query += ` AND p.status = $${idx++}`;
    values.push(status);
  }

  query += `
    ORDER BY p.created_at DESC
    LIMIT $${idx++} OFFSET $${idx++}
  `;

  values.push(limit, offset);

  const result = await pool.query(query, values);

  res.json({
    page,
    limit,
    count: result.rows.length,
    payments: result.rows
  });
};

