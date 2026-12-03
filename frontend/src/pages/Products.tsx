
import { useState } from "react";
import { Link } from "react-router-dom";
import "./products.css";

type Product = {
    id: number;
    name: string;
    category: string;
    price: number;
    emoji: string;
};

const products: Product[] = [
    { id: 1, name: "Gummy Bears", category: "Gummies", price: 15, emoji: "🐻" },
    { id: 2, name: "Jelly Beans", category: "Gummies", price: 12, emoji: "🍬" },
    { id: 3, name: "Chocolate Bars", category: "Chocolates", price: 20, emoji: "🍫" },
    { id: 4, name: "Chocolate Buttons", category: "Chocolates", price: 10, emoji: "🍫" },
    { id: 5, name: "Lollipops", category: "Lollipops", price: 8, emoji: "🍭" },
    { id: 6, name: "Candy Canes", category: "Hard Sweets", price: 10, emoji: "🍬" },
    { id: 7, name: "Fruit Drops", category: "Hard Sweets", price: 12, emoji: "🍡" },
    { id: 8, name: "Marshmallows", category: "Other Treats", price: 18, emoji: "☁️" }
];

function Products() {
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [cartCount, setCartCount] = useState(() => {
        const cart = JSON.parse(localStorage.getItem("cart") || "[]");
        return cart.reduce(
            (total: number, item: { quantity: number }) => total + item.quantity,
            0
        );
    });

    const categories = [
        "All",
        "Gummies",
        "Chocolates",
        "Lollipops",
        "Hard Sweets",
        "Other Treats"
    ];

    const filteredProducts = products.filter((product) => {
        const matchesSearch = product.name
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesCategory =
            category === "All" || product.category === category;

        return matchesSearch && matchesCategory;
    });

    const addToCart = (product: Product) => {
        const cart = JSON.parse(localStorage.getItem("cart") || "[]");

        const existingProduct = cart.find(
            (item: Product & { quantity: number }) => item.id === product.id
        );

        if (existingProduct) {
            existingProduct.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }

        localStorage.setItem("cart", JSON.stringify(cart));
        setCartCount((previous) => previous + 1);
    };

    return (
        <div className="products-page">
            <header className="products-nav">
                <Link to="/dashboard" className="products-logo">
                    ⭐ Sweets of Stars
                </Link>

                <nav>
                    <Link to="/dashboard">Home</Link>
                    <Link to="/products">Shop</Link>
                    <Link to="/orders">My Orders</Link>
                </nav>

                <Link to="/cart" className="cart-link">
                    🛒 Cart ({cartCount})
                </Link>
            </header>

            <main className="products-content">
                <section className="shop-banner">
                    <p className="banner-small">WELCOME TO SWEETS OF STARS</p>
                    <h1>Life is sweeter with a little treat! 🍭</h1>
                    <p>Find your favourite sweets and have them delivered to your door.</p>
                </section>

                <section className="shop-tools">
                    <input
                        type="search"
                        placeholder="Search for sweets..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <div className="category-list">
                        {categories.map((item) => (
                            <button
                                key={item}
                                className={category === item ? "category active" : "category"}
                                onClick={() => setCategory(item)}
                            >
                                {item}
                            </button>
                        ))}
                    </div>
                </section>

                <section className="product-section">
                    <div className="section-heading">
                        <h2>Our Sweet Collection</h2>
                        <span>{filteredProducts.length} products</span>
                    </div>

                    <div className="product-grid">
                        {filteredProducts.map((product) => (
                            <article className="product-card" key={product.id}>
                                <div className="product-picture">
                                    <span>{product.emoji}</span>
                                </div>

                                <div className="product-details">
                                    <span className="product-category">
                                        {product.category}
                                    </span>

                                    <h3>{product.name}</h3>

                                    <div className="product-bottom">
                                        <strong>R {product.price.toFixed(2)}</strong>

                                        <button onClick={() => addToCart(product)}>
                                            + Add
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>

                    {filteredProducts.length === 0 && (
                        <p className="no-products">
                            No sweets found. Try another search.
                        </p>
                    )}
                </section>
            </main>
        </div>
    );
}

export default Products;
