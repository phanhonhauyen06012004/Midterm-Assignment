import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, "products.json");
const PORT = 5000;

const app = express();
app.use(cors());
app.use(express.json());

function readProducts() {
  const raw = fs.readFileSync(DATA_FILE, "utf8");
  return JSON.parse(raw);
}

function writeProducts(products) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2), "utf8");
}

function validateProductBody(body) {
  const fields = ["name", "category", "price", "image", "stock"];
  for (const key of fields) {
    if (body[key] === undefined || body[key] === null) {
      return { ok: false, message: `Thiếu field: ${key}` };
    }
    if (body[key] === "") {
      return { ok: false, message: `Field ${key} không được rỗng` };
    }
  }
  const price = Number(body.price);
  const stock = Number(body.stock);
  if (Number.isNaN(price) || price <= 0) {
    return { ok: false, message: "price phải là số và > 0" };
  }
  if (Number.isNaN(stock) || stock < 0) {
    return { ok: false, message: "stock phải là số và >= 0" };
  }
  return { ok: true };
}

app.get("/products", (req, res) => {
  try {
    let list = readProducts();
    const { category, search } = req.query;
    if (category) {
      list = list.filter(
        (p) => p.category.toLowerCase() === String(category).toLowerCase()
      );
    }
    if (search) {
      const q = String(search).toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q));
    }
    res.json(list);
  } catch (e) {
    res.status(500).json({ message: "Lỗi đọc dữ liệu" });
  }
});

app.get("/products/:id", (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    const products = readProducts();
    const product = products.find((p) => p.id === id);
    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    res.json(product);
  } catch (e) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

app.post("/products", (req, res) => {
  try {
    const check = validateProductBody(req.body);
    if (!check.ok) {
      return res.status(400).json({ message: check.message });
    }
    const products = readProducts();
    const maxId = products.reduce((m, p) => Math.max(m, p.id), 0);
    const newProduct = {
      id: maxId + 1,
      name: String(req.body.name),
      category: String(req.body.category),
      price: Number(req.body.price),
      image: String(req.body.image),
      stock: Number(req.body.stock),
    };
    products.push(newProduct);
    writeProducts(products);
    res.status(201).json(newProduct);
  } catch (e) {
    res.status(500).json({ message: "Lỗi ghi dữ liệu" });
  }
});

app.put("/products/:id", (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    const check = validateProductBody(req.body);
    if (!check.ok) {
      return res.status(400).json({ message: check.message });
    }
    const products = readProducts();
    const idx = products.findIndex((p) => p.id === id);
    if (idx === -1) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    products[idx] = {
      id,
      name: String(req.body.name),
      category: String(req.body.category),
      price: Number(req.body.price),
      image: String(req.body.image),
      stock: Number(req.body.stock),
    };
    writeProducts(products);
    res.json(products[idx]);
  } catch (e) {
    res.status(500).json({ message: "Lỗi ghi dữ liệu" });
  }
});

app.delete("/products/:id", (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    const products = readProducts();
    const next = products.filter((p) => p.id !== id);
    if (next.length === products.length) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    writeProducts(next);
    res.status(204).send();
  } catch (e) {
    res.status(500).json({ message: "Lỗi ghi dữ liệu" });
  }
});

app.listen(PORT, () => {
  console.log(`API chạy tại http://localhost:${PORT}`);
});
