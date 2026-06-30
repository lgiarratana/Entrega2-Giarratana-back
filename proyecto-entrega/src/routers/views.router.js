import { Router } from "express";
import { ProductManager } from "../managers/ProductManager.js";

const router = Router();
const manager = new ProductManager();

// GET / → home con lista estática
router.get("/", async (req, res) => {
  try {
    const products = await manager.getAll();
    res.render("home", {
      title: "TechDrop — Productos",
      products,
      isEmpty: products.length === 0,
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// GET /realtimeproducts → lista reactiva con websockets
router.get("/realtimeproducts", async (req, res) => {
  try {
    const products = await manager.getAll();
    res.render("realTimeProducts", {
      title: "TechDrop — Live Products",
      products,
      isEmpty: products.length === 0,
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

export default router;
