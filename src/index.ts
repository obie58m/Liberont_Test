import express from "express";
import { z } from "zod";
import { pool } from "./db";
import cors from "cors";

import {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  updateProduct,
} from "./productsRepo";

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

const port = Number(process.env.APP_PORT || 8080);

// Health
app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok" });
  } catch (e) {
    res.status(500).json({ status: "error" });
  }
});

// Schemas
const createSchema = z.object({
  id: z.string().regex(/^\d+$/).optional(),
  name: z.string().min(1),
  price: z.number().int().nonnegative(),
});

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  price: z.number().int().nonnegative().optional(),
}).refine(v => v.name !== undefined || v.price !== undefined, {
  message: "Provide at least one of: name, price",
});

// Create
app.post("/api/v1/products", async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const product = await createProduct(parsed.data);
  res.status(201).json({ data: product });
});

// Read (list + search with pagination)
app.get("/api/v1/products", async (req, res) => {
  const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(String(req.query.page_size ?? "20"), 10) || 20));

  const name = typeof req.query.name === "string" ? req.query.name : undefined;
  const priceMin = req.query.price_min !== undefined ? Number(req.query.price_min) : undefined;
  const priceMax = req.query.price_max !== undefined ? Number(req.query.price_max) : undefined;

  if (
    (priceMin !== undefined && Number.isNaN(priceMin)) ||
    (priceMax !== undefined && Number.isNaN(priceMax))
  ) {
    return res.status(400).json({ error: "price_min/price_max must be numbers" });
  }

  const { data, total } = await listProducts({ page, pageSize, name, priceMin, priceMax });
  res.json({
    data,
    pagination: { page, page_size: pageSize, total }
  });
});

// Read single
app.get("/api/v1/products/:id", async (req, res) => {
  const { id } = req.params;

  if (!/^\d+$/.test(id)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  const product = await getProductById(id);
  if (!product) {
    return res.status(404).json({ error: "Not found" });
  }

  res.json({ data: product });
});

// Update
app.put("/api/v1/products/:id", async (req, res) => {
  const { id } = req.params;

  if (!/^\d+$/.test(id)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const product = await updateProduct(id, parsed.data);
  if (!product) {
    return res.status(404).json({ error: "Not found or nothing to update" });
  }

  res.json({ data: product });
});

// Delete
app.delete("/api/v1/products/:id", async (req, res) => {
  const { id } = req.params;

  if (!/^\d+$/.test(id)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  const ok = await deleteProduct(id);
  if (!ok) {
    return res.status(404).json({ error: "Not found" });
  }

  res.status(204).send();
});

app.listen(8080, () => {
  console.log(`API listening on :8080`);
});
