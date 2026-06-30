import fs from "fs/promises";
import path from "path";

const DB_PATH = path.resolve("src/data/products.json");

export class ProductManager {
  async #read() {
    try {
      const raw = await fs.readFile(DB_PATH, "utf-8");
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  async #write(products) {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(products, null, 2));
  }

  async getAll() {
    return this.#read();
  }

  async getById(id) {
    const products = await this.#read();
    return products.find((p) => p.id === id) ?? null;
  }

  async addProduct({ title, description, price, code, stock, category, thumbnails = [] }) {
    const products = await this.#read();

    if (!title || !description || !price || !code || stock === undefined || !category) {
      throw new Error("Todos los campos son requeridos.");
    }
    if (products.some((p) => p.code === code)) {
      throw new Error(`Ya existe un producto con el código "${code}".`);
    }

    const newProduct = {
      id: products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1,
      title,
      description,
      price: Number(price),
      code,
      stock: Number(stock),
      category,
      thumbnails,
      status: true,
    };

    products.push(newProduct);
    await this.#write(products);
    return newProduct;
  }

  async updateProduct(id, updates) {
    const products = await this.#read();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) throw new Error(`Producto con id ${id} no encontrado.`);

    // id is immutable
    const { id: _ignored, ...safeUpdates } = updates;
    products[index] = { ...products[index], ...safeUpdates };
    await this.#write(products);
    return products[index];
  }

  async deleteProduct(id) {
    const products = await this.#read();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) throw new Error(`Producto con id ${id} no encontrado.`);

    const [removed] = products.splice(index, 1);
    await this.#write(products);
    return removed;
  }
}
