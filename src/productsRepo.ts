import { pool } from "./db";

export type Product = {
  id: string;      // BIGINT comes back as string in node-postgres
  name: string;
  price: number;
  created_at: string;
  updated_at: string;
};

export async function createProduct(input: { name: string; price: number; id?: string }) {
  if (input.id) {
    const { rows } = await pool.query<Product>(
      `INSERT INTO products (id, name, price) VALUES ($1, $2, $3)
       RETURNING id::text, name, price, created_at, updated_at`,
      [input.id, input.name, input.price]
    );
    return rows[0];
  } else {
    const { rows } = await pool.query<Product>(
      `INSERT INTO products (name, price) VALUES ($1, $2)
       RETURNING id::text, name, price, created_at, updated_at`,
      [input.name, input.price]
    );
    return rows[0];
  }
}

export async function getProductById(id: string) {
  const { rows } = await pool.query<Product>(
    `SELECT id::text, name, price, created_at, updated_at FROM products WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
}

export async function updateProduct(id: string, changes: { name?: string; price?: number }) {
  const sets: string[] = [];
  const vals: any[] = [];
  let idx = 1;

  if (changes.name !== undefined) {
    sets.push(`name = $${idx++}`);
    vals.push(changes.name);
  }
  if (changes.price !== undefined) {
    sets.push(`price = $${idx++}`);
    vals.push(changes.price);
  }
  if (sets.length === 0) return null;

  sets.push(`updated_at = NOW()`);

  vals.push(id);
  const { rows } = await pool.query<Product>(
    `UPDATE products SET ${sets.join(", ")} WHERE id = $${idx}
     RETURNING id::text, name, price, created_at, updated_at`,
    vals
  );
  return rows[0] || null;
}

export async function deleteProduct(id: string) {
  const { rowCount } = await pool.query(
    `DELETE FROM products WHERE id = $1`,
    [id]
  );
  return (rowCount ?? 0) > 0;  // safe fix for TS: rowCount is number | null
}

export async function listProducts(opts: {
  page: number;
  pageSize: number;
  name?: string;
  priceMin?: number;
  priceMax?: number;
}) {
  const { page, pageSize, name, priceMin, priceMax } = opts;

  const where: string[] = [];
  const vals: any[] = [];
  let idx = 1;

  if (name) {
    where.push(`name ILIKE $${idx++}`);
    vals.push(`%${name}%`);
  }
  if (priceMin !== undefined) {
    where.push(`price >= $${idx++}`);
    vals.push(priceMin);
  }
  if (priceMax !== undefined) {
    where.push(`price <= $${idx++}`);
    vals.push(priceMax);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  // rows
  vals.push(pageSize);
  vals.push((page - 1) * pageSize);
  const { rows } = await pool.query<Product>(
    `SELECT id::text, name, price, created_at, updated_at
     FROM products
     ${whereSql}
     ORDER BY id ASC
     LIMIT $${idx++} OFFSET $${idx}`,
    vals
  );

  // total
  const { rows: countRows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM products ${whereSql}`,
    vals.slice(0, vals.length - 2) // exclude limit/offset
  );

  return {
    data: rows,
    total: Number(countRows[0].count),
  };
}
