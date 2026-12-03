
import { Link } from "react-router-dom";
import "./dashboard.css";

function Dashboard() {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    return (
        <div className="dashboard">
            <nav className="dashboard-nav">
                <h2 className="dashboard-logo">Sweet Of Stars</h2>

                <div className="nav-links">
                    <Link to="/dashboard">Home</Link>
                   <Link to="/products">Shop Now</Link>
                    <Link to="/profile">Profile</Link>
                </div>

                <button
                    className="logout-btn"
                    onClick={() => {
                        localStorage.removeItem("token");
                        localStorage.removeItem("user");
                        window.location.href = "/login";
                    }}
                >
                    Logout
                </button>
            </nav>

            <main className="dashboard-content">
                <section className="welcome-section">
                    <div>
                        <h1>Welcome back, {user?.full_name || "Customer"}!</h1>
                        <p>What would you like to do today?</p>
                    </div>

                    <span className="welcome-icon">🚚</span>
                </section>

                <section className="dashboard-actions">
                    <div className="dashboard-card">
                        <span>📦</span>
                        <h3>Place an Order</h3>
                        <p>Send a package to your destination.</p>
                        <Link to="/place-order">Get Started</Link>
                    </div>

                    <div className="dashboard-card">
                        <span>📍</span>
                        <h3>Track Delivery</h3>
                        <p>Check the progress of your delivery.</p>
                        <Link to="/track-order">Track Now</Link>
                    </div>

                    <div className="dashboard-card">
                        <span>📋</span>
                        <h3>My Orders</h3>
                        <p>View your previous and current orders.</p>
                        <Link to="/orders">View Orders</Link>
                    </div>
                </section>

                <section className="recent-orders">
                    <h2>Recent Orders</h2>
                    <p>Your recent deliveries will appear here.</p>
                </section>
            </main>
        </div>
    );
}

export default Dashboard;