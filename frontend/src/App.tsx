

import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import AdminProducts from "./pages/AdminProducts";
import AdminOrders from "./pages/AdminOrders";
import DriverDashboard from "./pages/DriverDashboard";
import MyOrders from "./pages/MyOrders";
import TrackOrder from "./pages/TrackOrder";
import AdminDashboard from "./pages/AdminDashboard";

import "./App.css";

const sweetCategories = [
    { name: "Sour Sweets", icon: "🍋", description: "Sweet, sour and tangy treats" },
    { name: "Candies", icon: "🍬", description: "Colourful little delights" },
    { name: "Chocolates", icon: "🍫", description: "Chocolate for every craving" },
    { name: "Chappies & Gum", icon: "🫧", description: "Chewy bubble gum favourites" },
    { name: "Gummies & Jellies", icon: "🐻", description: "Fun, fruity and chewy" },
    { name: "Marshmallows", icon: "☁️", description: "Soft and fluffy treats" },
    { name: "Lollipops", icon: "🍭", description: "A little sweetness on a stick" },
    { name: "Sweet Mixes", icon: "🎁", description: "A mixture of sweet surprises" }
];

function Home() {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const dashboardPath = user
        ? user.role === "admin"
            ? "/admin/dashboard"
            : user.role === "driver"
                ? "/driver/dashboard"
                : "/dashboard"
        : "/login";

    return (
        <div className="sweet-home">

            <header className="sweet-navbar">

                <Link to="/" className="sweet-logo">
                    ⭐ Sweets of Stars
                </Link>

                <nav className="sweet-nav-links">

                    <Link to="/products">Shop</Link>
                    <Link to="/cart">My Cart</Link>

                    {user ? (
                        <Link to={dashboardPath}>My Dashboard</Link>
                    ) : (
                        <>
                            <Link to="/login">Login</Link>
                            <Link to="/register" className="nav-register">
                                Sign Up
                            </Link>
                        </>
                    )}
                </nav>

            </header>

            <main>

                <section className="sweet-hero">

                    <div className="sweet-hero-content">

                        <span className="sweet-tagline">
                            ✨ A LITTLE BIT OF SWEETNESS ✨
                        </span>

                        <h1>
                            Welcome to
                            <span> Sweets of Stars!</span>
                        </h1>

                        <p>
                            Your happy place for chocolates, sour sweets,
                            candies, Chappies and all your favourite treats.
                        </p>

                        <Link to="/products" className="sweet-shop-button">
                            Shop Now 🍬
                        </Link>

                        {!user && (
                            <p className="sweet-signup-text">
                                New here?{" "}
                                <Link to="/register">
                                    Create an account
                                </Link>
                            </p>
                        )}

                        {user && (
                            <p className="sweet-signup-text">
                                Welcome back, {user.full_name}!
                            </p>
                        )}

                    </div>

                    <div className="sweet-hero-decoration">
                        <span>🍭</span>
                        <span>🍫</span>
                        <span>🍬</span>
                        <span>🍡</span>
                        <span>🍭</span>
                    </div>

                </section>

                <section className="sweet-categories">

                    <div className="sweet-section-heading">
                        <span>FIND YOUR FAVOURITE</span>

                        <h2>Explore Our Sweet Categories</h2>

                        <p>
                            There is something delicious for everyone!
                        </p>
                    </div>

                    <div className="sweet-category-grid">

                        {sweetCategories.map((category) => (
                            <Link
                                to="/products"
                                className="sweet-category-card"
                                key={category.name}
                            >
                                <span className="sweet-category-icon">
                                    {category.icon}
                                </span>

                                <h3>{category.name}</h3>

                                <p>{category.description}</p>

                                <span className="category-shop-link">
                                    Explore →
                                </span>
                            </Link>
                        ))}

                    </div>

                </section>

                <section className="sweet-bottom-banner">

                    <h2>
                        Life is sweeter with a little treat! 🍬
                    </h2>

                    <p>
                        Find your favourites and place your order today.
                    </p>

                    <Link to="/products" className="sweet-shop-button">
                        Start Shopping
                    </Link>

                </section>

            </main>

            <footer className="sweet-footer">

                <h3>⭐ Sweets of Stars</h3>

                <p>Making every moment a little sweeter.</p>

                <span>
                    © {new Date().getFullYear()} Sweets of Stars.
                    All rights reserved.
                </span>

            </footer>

        </div>
    );
}

function App() {
    return (
        <BrowserRouter>

            <Routes>

                <Route path="/" element={<Home />} />

                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route path="/dashboard" element={<Dashboard />} />

                <Route path="/products" element={<Products />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />

                <Route path="/orders" element={<MyOrders />} />
                <Route path="/track-order" element={<TrackOrder />} />

                <Route path="/admin/products" element={<AdminProducts />} />
                <Route path="/admin/orders" element={<AdminOrders />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />

                <Route
                    path="/driver/dashboard"
                    element={<DriverDashboard />}
                />

                <Route
                    path="/place-order"
                    element={<Navigate to="/products" replace />}
                />

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
