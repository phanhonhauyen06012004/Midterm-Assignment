import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import AddProduct from "./AddProduct.jsx";
import { api } from "../utils/api.js";

const emptyProductForm = () => ({
  name: "",
  category: "",
  price: "",
  image: "",
  stock: "",
});

export default function App() {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [detailProduct, setDetailProduct] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(emptyProductForm());
  const [editLoading, setEditLoading] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");

  async function loadProducts() {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category.trim()) params.category = category.trim();
      const { data } = await api.get("/products", { params });
      setProducts(data);
    } catch (e) {
      setError(
        e.response?.data?.message || e.message || "Không tải được dữ liệu"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (location.pathname !== "/") return;
    loadProducts();
  }, [location.pathname, search, category]);

  useEffect(() => {
    api
      .get("/products")
      .then(({ data }) => {
        setAllCategories([...new Set(data.map((p) => p.category))].sort());
      })
      .catch(() => {});
  }, [location.pathname]);

  async function refreshCategories() {
    const { data } = await api.get("/products");
    setAllCategories([...new Set(data.map((p) => p.category))].sort());
  }

  async function handleDelete(id) {
    if (!window.confirm("Xóa sản phẩm này?")) return;
    setError("");
    try {
      await api.delete(`/products/${id}`);
      if (detailProduct?.id === id) closeDetail();
      if (editingId === id) closeEdit();
      await loadProducts();
      await refreshCategories();
    } catch (e) {
      setError(e.response?.data?.message || e.message || "Xóa thất bại");
    }
  }

  function closeDetail() {
    setDetailProduct(null);
    setDetailError("");
    setDetailLoading(false);
  }

  async function openDetail(id) {
    closeEdit();
    setDetailLoading(true);
    setDetailError("");
    setDetailProduct(null);
    try {
      const { data } = await api.get(`/products/${id}`);
      setDetailProduct(data);
    } catch (e) {
      setDetailError(
        e.response?.data?.message || e.message || "Không tải được sản phẩm"
      );
    } finally {
      setDetailLoading(false);
    }
  }

  function closeEdit() {
    setEditingId(null);
    setEditForm(emptyProductForm());
    setEditError("");
    setEditLoading(false);
    setEditSaving(false);
  }

  async function openEdit(id) {
    closeDetail();
    setEditingId(id);
    setEditLoading(true);
    setEditError("");
    setEditForm(emptyProductForm());
    try {
      const { data } = await api.get(`/products/${id}`);
      setEditForm({
        name: data.name,
        category: data.category,
        price: String(data.price),
        image: data.image,
        stock: String(data.stock),
      });
    } catch (e) {
      setEditError(
        e.response?.data?.message || e.message || "Không tải được sản phẩm"
      );
    } finally {
      setEditLoading(false);
    }
  }

  async function handleEditSubmit(e) {
    e.preventDefault();
    if (editingId == null) return;
    setEditSaving(true);
    setEditError("");
    try {
      await api.put(`/products/${editingId}`, {
        name: editForm.name,
        category: editForm.category,
        price: Number(editForm.price),
        image: editForm.image,
        stock: Number(editForm.stock),
      });
      await loadProducts();
      await refreshCategories();
      closeEdit();
    } catch (e) {
      setEditError(
        e.response?.data?.message || e.message || "Cập nhật thất bại"
      );
    } finally {
      setEditSaving(false);
    }
  }

  const isList = location.pathname === "/";

  return (
    <div className="layout">
      <header className="nav">
        <Link to="/" className="nav-brand-link">
          <span className="nav-brand">
            <span className="nav-brand-icon" aria-hidden="true" />
            ProductApp
          </span>
        </Link>
        <nav className="nav-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Products
          </NavLink>
          <NavLink
            to="/add"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Add Product
          </NavLink>
        </nav>
      </header>

      <main className="main">
        {error && isList && <p className="banner error">{error}</p>}
        {loading && isList && (
          <p className="banner loading">Đang tải...</p>
        )}

        <Routes>
          <Route
            path="/"
            element={
              <>
                <div className="page-head">
                  <h1 className="page-title">Product List</h1>
                  <div className="toolbar">
                    <input
                      className="toolbar-input"
                      placeholder="Search by name..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <select
                      className="toolbar-select"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      aria-label="Category"
                    >
                      <option value="">All Categories</option>
                      {allCategories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {!loading && products.length === 0 && (
                  <p className="empty">Không có sản phẩm nào.</p>
                )}

                <div className="product-grid">
                  {products.map((p) => (
                    <article key={p.id} className="product-card">
                      <div className="product-card-image-wrap">
                        <img
                          src={p.image}
                          alt=""
                          className="product-card-image"
                        />
                      </div>
                      <div className="product-card-body">
                        <h2 className="product-card-name">{p.name}</h2>
                        <p className="product-card-meta">
                          Category: {p.category}
                        </p>
                        <p className="product-card-meta">Price: ${p.price}</p>
                        <p className="product-card-meta">Stock: {p.stock}</p>
                        <div className="product-card-actions">
                          <button
                            type="button"
                            className="btn-detail"
                            onClick={() => openDetail(p.id)}
                          >
                            Detail
                          </button>
                          <button
                            type="button"
                            className="btn-edit"
                            onClick={() => openEdit(p.id)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn-delete"
                            onClick={() => handleDelete(p.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            }
          />
          <Route path="/add" element={<AddProduct />} />
        </Routes>
      </main>

      {(detailProduct || detailLoading || detailError) && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={closeDetail}
        >
          <div
            className="modal"
            role="dialog"
            aria-labelledby="detail-modal-title"
            aria-busy={detailLoading}
            onClick={(e) => e.stopPropagation()}
          >
            {detailLoading && (
              <p className="banner loading">Đang tải...</p>
            )}
            {!detailLoading && detailError && (
              <>
                <p className="banner error">{detailError}</p>
                <button type="button" className="btn-close" onClick={closeDetail}>
                  Back
                </button>
              </>
            )}
            {!detailLoading && detailProduct && (
              <>
                <h2 id="detail-modal-title" className="modal-title">
                  {detailProduct.name}
                </h2>
                <img
                  className="modal-image"
                  src={detailProduct.image}
                  alt=""
                />
                <p className="product-card-meta">
                  Category: {detailProduct.category}
                </p>
                <p className="product-card-meta">
                  Price: ${detailProduct.price}
                </p>
                <p className="product-card-meta">
                  Stock: {detailProduct.stock}
                </p>
                <p className="product-card-meta">ID: {detailProduct.id}</p>
                <button type="button" className="btn-close" onClick={closeDetail}>
                  Back
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {editingId !== null && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={closeEdit}
        >
          <div
            className="modal modal-wide"
            role="dialog"
            aria-labelledby="edit-modal-title"
            aria-busy={editLoading || editSaving}
            onClick={(e) => e.stopPropagation()}
          >
            {editLoading && (
              <p className="banner loading">Đang tải...</p>
            )}
            {!editLoading && editError && !editForm.name && (
              <p className="banner error">{editError}</p>
            )}
            {!editLoading && (editForm.name || !editError) && (
              <form className="edit-form" onSubmit={handleEditSubmit}>
                <h2 id="edit-modal-title" className="modal-title">
                  Chỉnh sửa sản phẩm
                </h2>
                {editError && (
                  <p className="banner error edit-form-banner">
                    {editError}
                  </p>
                )}
                <label>
                  Name
                  <input
                    required
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, name: e.target.value })
                    }
                  />
                </label>
                <label>
                  Category
                  <input
                    required
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm({ ...editForm, category: e.target.value })
                    }
                  />
                </label>
                <label>
                  Price
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={editForm.price}
                    onChange={(e) =>
                      setEditForm({ ...editForm, price: e.target.value })
                    }
                  />
                </label>
                <label>
                  Image URL
                  <input
                    required
                    value={editForm.image}
                    onChange={(e) =>
                      setEditForm({ ...editForm, image: e.target.value })
                    }
                  />
                </label>
                <label>
                  Stock
                  <input
                    required
                    type="number"
                    min="0"
                    value={editForm.stock}
                    onChange={(e) =>
                      setEditForm({ ...editForm, stock: e.target.value })
                    }
                  />
                </label>
                <button
                  type="submit"
                  className="btn-apply edit-modal-submit"
                  disabled={editSaving}
                >
                  {editSaving ? "Saving..." : "Update"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
