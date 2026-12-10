
         
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./products.css";

import { API_URL } from "../api";
import { getProductImage, isPackagedProduct } from "../productImages";

type Product = {
    id: number;
    name: string;
    category: string;
    price: number;
};

type CartItem = Product & {
    quantity: number;
};

function Products() {
    const [products, setProducts] = useState<Product[]>([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [cartCount, setCartCount] = useState<number>(() => {
        try {
            const cart = JSON.parse(localStorage.getItem("cart") || "[]");

            if (!Array.isArray(cart)) return 0;

            return cart.reduce(
                (total: number, item: { quantity?: number }) =>
                    total + (Number(item.quantity) || 0),
                0
            );
        } catch {
            return 0;
        }
    });

    // LOAD ACTIVE PRODUCTS FROM THE DATABASE
    useEffect(() => {
        const loadProducts = async () => {
            try {
                const response = await fetch(`${API_URL}/api/products`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to load products."
                    );
                }

                if (!Array.isArray(data)) {
                    throw new Error(
                        "The server returned an invalid product list."
                    );
                }

                const databaseProducts: Product[] = data.map((item) => ({
                    id: Number(item.id),
                    name: String(item.name),
                    category: String(item.category),
                    price: Number(item.price)
                }));

                setProducts(databaseProducts);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to connect to the shop."
                );
            } finally {
                setLoading(false);
            }
        };

        void loadProducts();
    }, []);

    // CREATE CATEGORY FILTERS FROM DATABASE PRODUCTS
    const categories = [
        "All",
        ...Array.from(
            new Set(products.map((product) => product.category))
        )
    ];

    // SEARCH AND FILTER PRODUCTS
    const filteredProducts = products.filter((product) => {
        const matchesSearch = product.name
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesCategory =
            category === "All" || product.category === category;

        return matchesSearch && matchesCategory;
    });

    // ADD PRODUCT TO CART
    const addToCart = (product: Product) => {
        try {
            const storedCart = JSON.parse(
                localStorage.getItem("cart") || "[]"
            );

            const cart: CartItem[] = Array.isArray(storedCart)
                ? storedCart
                : [];

            const existingProduct = cart.find(
                (item) => item.id === product.id
            );

            if (existingProduct) {
                existingProduct.quantity += 1;
            } else {
                cart.push({
                    ...product,
                    quantity: 1
                });
            }

            localStorage.setItem("cart", JSON.stringify(cart));

            setCartCount(
                cart.reduce(
                    (total, item) => total + item.quantity,
                    0
                )
            );
        } catch {
            setError("Unable to update your cart. Please try again.");
        }
    };

    return (
        <div className="products-page">
            <header className="products-nav">
                <Link to="/" className="products-logo">
                    Sweets of Stars
                </Link>

                <nav>
                    <Link to="/orders">My Orders</Link>
                </nav>

                <Link to="/cart" className="cart-link">
                    Cart ({cartCount})
                </Link>
            </header>

            <main className="products-content">
                <section className="shop-banner">
                    <p className="banner-small">
                        WELCOME TO SWEETS OF STARS
                    </p>

                    <h1>Life is sweeter with a little treat!</h1>

                    <p>
                        Find your favourite sweets and have them
                        delivered to your door.
                    </p>
                </section>

                <section className="shop-tools">
                    <input
                        type="search"
                        placeholder="Search for sweets..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />

                    {!loading && !error && products.length > 0 && (
                        <div className="category-list">
                            {categories.map((item) => (
                                <button
                                    key={item}
                                    className={
                                        category === item
                                            ? "category active"
                                            : "category"
                                    }
                                    onClick={() => setCategory(item)}
                                >
                                    {item}
                                </button>
                            ))}
                        </div>
                    )}
                </section>

                <section className="product-section">
                    <div className="section-heading">
                        <h2>Our Sweet Collection</h2>

                        <span>
                            {loading
                                ? "Loading..."
                                : `${filteredProducts.length} products`}
                        </span>
                    </div>

                    {loading && (
                        <p className="no-products">
                            Loading our sweet collection...
                        </p>
                    )}

                    {error && (
                        <p className="no-products">
                            {error}
                        </p>
                    )}

                    {!loading && !error && products.length === 0 && (
                        <div className="no-products">
                            <h3>Our collection is being prepared!</h3>
                            <p>
                                There are no sweets available yet.
                                Please check back soon.
                            </p>
                        </div>
                    )}

                    {!loading && !error && products.length > 0 && (
                        <>
                            <div className="product-grid">
                                {filteredProducts.map((product) => (
                                    <article
                                        className="product-card"
                                        key={product.id}
                                    >
                                        <div className="product-picture">
                                            <img
                                                src={getProductImage(
                                                    product.category,
                                                    product.name
                                                )}
                                                className={
                                                    isPackagedProduct(product.name)
                                                        ? "packaged-product"
                                                        : undefined
                                                }
                                                alt={product.name}
                                                loading="lazy"
                                            />
                                        </div>

                                        <div className="product-details">
                                            <span className="product-category">
                                                {product.category}
                                            </span>

                                            <h3>{product.name}</h3>

                                            <div className="product-bottom">
                                                <strong>
                                                    R {product.price.toFixed(2)}
                                                </strong>

                                                <button
                                                    onClick={() =>
                                                        addToCart(product)
                                                    }
                                                >
                                                    + Add
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>

                            {filteredProducts.length === 0 && (
                                <p className="no-products">
                                    No sweets match your search.
                                    Try another search or category.
                                </p>
                            )}
                        </>
                    )}
                </section>
            </main>
        </div>
    );
}

export default Products;
               

