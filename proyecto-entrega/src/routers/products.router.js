import { Router } from "express";
import { ProductManager } from "../managers/ProductManager.js";

const router = Router();
const manager = new ProductManager();

// GET /api/products
router.get("/", async (req, res) => {
  try {
    const { limit } = req.query;
    let products = await manager.getAll();
    if (limit) products = products.slice(0, Number(limit));
    res.json({ status: "success", payload: products });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// GET /api/products/:pid
router.get("/:pid", async (req, res) => {
  try {
    const product = await manager.getById(Number(req.params.pid));
    if (!product) return res.status(404).json({ status: "error", message: "Producto no encontrado." });
    res.json({ status: "success", payload: product });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// POST /api/products
router.post("/", async (req, res) => {
  try {
    const product = await manager.addProduct(req.body);

    // Emit via socket.io (io is attached to app in app.js)
    const io = req.app.get("io");
    const allProducts = await manager.getAll();
    io.emit("products-updated", allProducts);

    res.status(201).json({ status: "success", payload: product });
  } catch (err) {
    res.status(400).json({ status: "error", message: err.message });
  }
});

// PUT /api/products/:pid
router.put("/:pid", async (req, res) => {
  try {
    const updated = await manager.updateProduct(Number(req.params.pid), req.body);
    const io = req.app.get("io");
    const allProducts = await manager.getAll();
    io.emit("products-updated", allProducts);
    res.json({ status: "success", payload: updated });
  } catch (err) {
    res.status(400).json({ status: "error", message: err.message });
  }
});

// DELETE /api/products/:pid
router.delete("/:pid", async (req, res) => {
  try {
    const removed = await manager.deleteProduct(Number(req.params.pid));

    const io = req.app.get("io");
    const allProducts = await manager.getAll();
    io.emit("products-updated", allProducts);

    res.json({ status: "success", payload: removed });
  } catch (err) {
    res.status(404).json({ status: "error", message: err.message });
  }
});

export default router;
