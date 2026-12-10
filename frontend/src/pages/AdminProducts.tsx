
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import "./admin-products.css";

type Product = {
    id: number;
    name: string;
    category: string;
    price: string | number;
    is_active: boolean;
};

import { API_URL } from "../api";

function AdminProducts() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [price, setPrice] = useState("");
    const [editingId, setEditingId] = useState<number | null>(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadProducts = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            setError("Please log in as an administrator.");
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/api/products/admin`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load products."
                );
            }

            setProducts(data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load products."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- Start the initial API request from this effect.
        void loadProducts();
    }, []);

    const resetForm = () => {
        setName("");
        setCategory("");
        setPrice("");
        setEditingId(null);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const token = localStorage.getItem("token");
        const numericPrice = Number(price);

        if (!token) {
            setError("Please log in again.");
            return;
        }

        if (
            !name.trim() ||
            !category.trim() ||
            price.trim() === "" ||
            !Number.isFinite(numericPrice) ||
            numericPrice < 0
        ) {
            setError("Please enter a valid name, category and price.");
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const url = editingId
                ? `${API_URL}/api/products/${editingId}`
                : `${API_URL}/api/products`;

            const response = await fetch(url, {
                method: editingId ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: name.trim(),
                    category: category.trim(),
                    price: numericPrice
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to save product."
                );
            }

            setSuccess(data.message);
            resetForm();
            await loadProducts();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to save product."
            );
        } finally {
            setSaving(false);
        }
    };

    const editProduct = (product: Product) => {
        setEditingId(product.id);
        setName(product.name);
        setCategory(product.category);
        setPrice(String(product.price));
        setError("");
        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const changeProductStatus = async (product: Product) => {
        const token = localStorage.getItem("token");

        if (!token) {
            setError("Please log in again.");
            return;
        }

        setError("");
        setSuccess("");

        try {
            const response = await fetch(
                `${API_URL}/api/products/${product.id}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        is_active: !product.is_active
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update product status."
                );
            }

            setSuccess(data.message);
            await loadProducts();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to update product status."
            );
        }
    };

    return (
        <div className="admin-products-page">
            <header className="admin-products-header">
                <Link to="/admin/dashboard" className="admin-products-logo">
                    ⭐ Sweets of Stars
                </Link>

                <nav>
                    <Link to="/admin/orders">Orders</Link>
                </nav>
            </header>

            <main className="admin-products-content">
                <section className="admin-products-heading">
                    <div>
                        <p>ADMINISTRATION</p>
                        <h1>Product Management</h1>
                        <span>
                            Manage the sweets available in your shop.
                        </span>
                    </div>

                    <div className="product-count">
                        {products.length} products
                    </div>
                </section>

                <section className="admin-product-form">
                    <h2>
                        {editingId ? "Edit Product" : "Add a New Product"}
                    </h2>

                    <form onSubmit={handleSubmit}>
                        <div className="admin-form-grid">
                            <div>
                                <label htmlFor="productName">
                                    Product name
                                </label>
                                <input
                                    id="productName"
                                    type="text"
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    placeholder="Enter product name"
                                    maxLength={150}
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="productCategory">
                                    Category
                                </label>
                                <input
                                    id="productCategory"
                                    type="text"
                                    value={category}
                                    onChange={(event) =>
                                        setCategory(event.target.value)
                                    }
                                    placeholder="Enter category"
                                    maxLength={80}
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="productPrice">
                                    Price (R)
                                </label>
                                <input
                                    id="productPrice"
                                    type="number"
                                    min="0"
                                    max="99999999.99"
                                    step="0.01"
                                    value={price}
                                    onChange={(event) =>
                                        setPrice(event.target.value)
                                    }
                                    placeholder="0.00"
                                    required
                                />
                            </div>
                        </div>

                        <div className="admin-form-buttons">
                            <button type="submit" disabled={saving}>
                                {saving
                                    ? "Saving..."
                                    : editingId
                                    ? "Update Product"
                                    : "Add Product"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="cancel-edit-button"
                                    onClick={resetForm}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>

                    {error && (
                        <p className="admin-error" role="alert">
                            {error}
                        </p>
                    )}

                    {success && (
                        <p className="admin-success" role="status">
                            {success}
                        </p>
                    )}
                </section>

                <section className="admin-products-list">
                    <div className="admin-list-heading">
                        <h2>Products Catalogue</h2>
                        <button
                            type="button"
                            onClick={() => {
                                setLoading(true);
                                void loadProducts();
                            }}
                        >
                            Refresh
                        </button>
                    </div>

                    {loading ? (
                        <p className="admin-empty-message">
                            Loading products...
                        </p>
                    ) : products.length === 0 ? (
                        <div className="admin-empty-message">
                            <span>🍬</span>
                            <h3>No products yet</h3>
                            <p>
                                Add your first sweet using the form above.
                            </p>
                        </div>
                    ) : (
                        <div className="admin-table-wrapper">
                            <table className="admin-products-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Category</th>
                                        <th>Price</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {products.map((product) => (
                                        <tr key={product.id}>
                                            <td>{product.name}</td>
                                            <td>{product.category}</td>
                                            <td>
                                                R{" "}
                                                {Number(product.price).toFixed(2)}
                                            </td>
                                            <td>
                                                <span
                                                    className={
                                                        product.is_active
                                                            ? "product-status active-status"
                                                            : "product-status inactive-status"
                                                    }
                                                >
                                                    {product.is_active
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="admin-actions">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            editProduct(product)
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="status-action"
                                                        onClick={() =>
                                                            void changeProductStatus(
                                                                product
                                                            )
                                                        }
                                                    >
                                                        {product.is_active
                                                            ? "Deactivate"
                                                            : "Activate"}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default AdminProducts;
