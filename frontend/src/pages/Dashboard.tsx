
import { Link, Navigate, useNavigate } from "react-router-dom";
import "./dashboard.css";

function Dashboard() {
    const navigate = useNavigate();

    const user = (() => {
        try {
            return JSON.parse(localStorage.getItem("user") || "null");
        } catch {
            return null;
        }
    })();

    // Protect the customer dashboard.
    if (!user || user.role !== "customer") {
        if (user?.role === "admin") {
            return <Navigate to="/admin/dashboard" replace />;
        }

        if (user?.role === "driver") {
            return <Navigate to="/driver/dashboard" replace />;
        }

        return <Navigate to="/login" replace />;
    }

    // Log out and return to the login page.
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
    };

    return (
        <div className="dashboard">

            <nav className="dashboard-nav">
                <Link to="/" className="dashboard-logo">
                    ⭐ Sweets of Stars
                </Link>

                <div className="nav-links">
                    <Link to="/products">Shop</Link>
                    <Link to="/orders">My Orders</Link>
                    <Link to="/cart">My Cart</Link>
                </div>

                <button
                    className="logout-btn"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </nav>

            <main className="dashboard-content">

                <section className="welcome-section">
                    <div className="welcome-text">
                        <span className="welcome-label">
                            CUSTOMER DASHBOARD
                        </span>

                        <h1>
                            Welcome back, {user.full_name || "Customer"}! 🍬
                        </h1>

                        <p>
                            Your next favourite treat is waiting for you.
                            Explore our sweets and enjoy something delicious!
                        </p>

                        <Link to="/products" className="welcome-button">
                            Explore Sweets →
                        </Link>
                    </div>

                    <div className="welcome-icon">🍭</div>
                </section>

                <section className="dashboard-heading">
                    <h2>Your Sweet Corner</h2>
                    <p>Everything you need, all in one place.</p>
                </section>

                <section className="dashboard-actions">

                    <div className="dashboard-card">
                        <span className="card-icon">🛍️</span>
                        <h3>Shop Sweets</h3>
                        <p>
                            Explore chocolates, sour sweets, candies
                            and all your favourite treats.
                        </p>
                        <Link to="/products">Start Shopping →</Link>
                    </div>

                    <div className="dashboard-card">
                        <span className="card-icon">🛒</span>
                        <h3>My Cart</h3>
                        <p>
                            View your selected sweets and
                            prepare your next order.
                        </p>
                        <Link to="/cart">View My Cart →</Link>
                    </div>

                    <div className="dashboard-card">
                        <span className="card-icon">📍</span>
                        <h3>Track Delivery</h3>
                        <p>
                            Follow your order and check
                            its latest delivery progress.
                        </p>
                        <Link to="/track-order">Track My Order →</Link>
                    </div>

                    <div className="dashboard-card">
                        <span className="card-icon">📋</span>
                        <h3>My Orders</h3>
                        <p>
                            View your current orders
                            and previous purchases.
                        </p>
                        <Link to="/orders">View My Orders →</Link>
                    </div>

                </section>

                <section className="recent-orders">
                    <div>
                        <span className="recent-icon">🍫</span>
                        <h2>Life is sweeter with Sweets of Stars!</h2>
                        <p>
                            Find something delicious today.
                            Your favourite treats are just a few clicks away.
                        </p>
                    </div>

                    <Link to="/products">
                        Browse Our Collection →
                    </Link>
                </section>

            </main>

            <footer className="dashboard-footer">
                ⭐ Sweets of Stars — Making every day a little sweeter!
            </footer>

        </div>
    );
}

export default Dashboard;
