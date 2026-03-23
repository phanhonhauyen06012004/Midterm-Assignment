import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../utils/api.js";

const emptyProductForm = () => ({
  name: "",
  category: "",
  price: "",
  image: "",
  stock: "",
});

export default function AddProduct() {
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyProductForm());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/products", {
        name: form.name,
        category: form.category,
        price: Number(form.price),
        image: form.image,
        stock: Number(form.stock),
      });
      navigate("/", { replace: true });
    } catch (e) {
      setError(
        e.response?.data?.message || e.message || "Thêm sản phẩm thất bại"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="add-section">
      <h1 className="page-title">Add Product</h1>
      {error && <p className="banner error">{error}</p>}
      <form className="add-form" onSubmit={handleSubmit}>
        <input
          required
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          required
          placeholder="Category"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        />
        <input
          required
          type="number"
          step="0.01"
          min="0.01"
          placeholder="Price"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
        />
        <input
          required
          placeholder="Image URL"
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
        />
        <input
          required
          type="number"
          min="0"
          placeholder="Stock"
          value={form.stock}
          onChange={(e) => setForm({ ...form, stock: e.target.value })}
        />
        <button type="submit" className="btn-apply" disabled={saving}>
          {saving ? "Saving..." : "Save product"}
        </button>
      </form>
    </section>
  );
}
