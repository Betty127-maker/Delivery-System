
import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import "./admin-dashboard.css";

import { API_URL } from "../api";

function formatMoney(amount: number) {
    return new Intl.NumberFormat("en-ZA", {
        style: "currency",
        currency: "ZAR"
    }).format(Number(amount) || 0);
}

function getDateKey(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getMonday(date: Date) {
    const monday = new Date(date);
    monday.setHours(0, 0, 0, 0);

    const day = monday.getDay();
    monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1));

    return monday;
}

function AdminDashboard() {
    const navigate = useNavigate();

    const user = (() => {
        try {
            return JSON.parse(localStorage.getItem("user") || "null");
        } catch {
            return null;
        }
    })();

    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

    // Log out and return to login page.
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
    };

    useEffect(() => {
        let active = true;

        const fetchOrders = async (isInitial = false) => {
            const token = localStorage.getItem("token");

            if (!token) {
                if (active) {
                    setError("Please log in as an administrator.");
                    setLoading(false);
                }
                return;
            }

            try {
                const response = await fetch(
                    `${API_URL}/api/orders/admin`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to load sales information."
                    );
                }

                if (active) {
                    setOrders(Array.isArray(data) ? data : []);
                    setError("");
                    setLastUpdated(new Date());
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load dashboard information."
                    );
                }
            } finally {
                if (active) {
                    if (isInitial) setLoading(false);
                    setRefreshing(false);
                }
            }
        };

        void fetchOrders(true);

        const interval = setInterval(() => {
            void fetchOrders(false);
        }, 15000);

        return () => {
            active = false;
            clearInterval(interval);
        };
    }, []);

    const refreshDashboard = async () => {
        setRefreshing(true);

        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `${API_URL}/api/orders/admin`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to refresh dashboard."
                );
            }

            setOrders(Array.isArray(data) ? data : []);
            setError("");
            setLastUpdated(new Date());
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to refresh dashboard."
            );
        } finally {
            setRefreshing(false);
        }
    };

    if (!user || user.role !== "admin") {
        return <Navigate to="/login" replace />;
    }

    const today = new Date();
    const todayKey = getDateKey(today);
    const monday = getMonday(today);

    const firstDayOfMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
    );

    const validOrders = orders.filter(
        order => order.status !== "cancelled"
    );

    const getOrderDate = (order: any): Date | null => {
        const date = new Date(order.created_at);
        return Number.isNaN(date.getTime()) ? null : date;
    };

    const totalSales = validOrders.reduce(
        (total, order) => total + Number(order.total_amount || 0),
        0
    );

    const todaySales = validOrders
        .filter(order => {
            const date = getOrderDate(order);
            return date && getDateKey(date) === todayKey;
        })
        .reduce(
            (total, order) => total + Number(order.total_amount || 0),
            0
        );

    const weeklySales = validOrders
        .filter(order => {
            const date = getOrderDate(order);
            return date && date >= monday && date <= today;
        })
        .reduce(
            (total, order) => total + Number(order.total_amount || 0),
            0
        );

    const monthlySales = validOrders
        .filter(order => {
            const date = getOrderDate(order);
            return date && date >= firstDayOfMonth && date <= today;
        })
        .reduce(
            (total, order) => total + Number(order.total_amount || 0),
            0
        );

    const completedOrders = orders.filter(
        order => order.status === "delivered"
    ).length;

    const pendingOrders = orders.filter(
        order =>
            order.status === "confirmed" &&
            !order.assigned_driver_id
    ).length;

    const chartDays = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() - i);

        const dateKey = getDateKey(date);

        const amount = validOrders
            .filter(order => {
                const orderDate = getOrderDate(order);
                return orderDate && getDateKey(orderDate) === dateKey;
            })
            .reduce(
                (total, order) => total + Number(order.total_amount || 0),
                0
            );

        chartDays.push({
            key: dateKey,
            label: date.toLocaleDateString("en-ZA", {
                weekday: "short"
            }),
            amount
        });
    }

    const highestSales = Math.max(
        ...chartDays.map(day => day.amount),
        1
    );

    const recentOrders = [...orders]
        .sort(
            (a, b) =>
                new Date(b.created_at).getTime() -
                new Date(a.created_at).getTime()
        )
        .slice(0, 5);

    return (
        <div className="admin-dashboard-page">

            <header className="admin-dashboard-header">

                <Link to="/admin/dashboard" className="admin-dashboard-logo">
                    ⭐ Sweets of Stars
                </Link>

                <nav>
                    <Link to="/admin/orders">Manage Orders</Link>
                    <Link to="/admin/products">Manage Products</Link>

                    <button
                        type="button"
                        className="admin-logout-btn"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </nav>

            </header>

            <main className="admin-dashboard-content">

                <section className="admin-dashboard-heading">
                    <div>
                        <p>ADMINISTRATION</p>
                        <h1>Sales Overview</h1>
                        <span>
                            Welcome, {user.full_name}. Here's how your
                            business is performing.
                        </span>

                        {lastUpdated && (
                            <p className="dashboard-last-updated">
                                Last updated: {lastUpdated.toLocaleTimeString()}
                                {" · "}Automatic updates every 15 seconds
                            </p>
                        )}
                    </div>

                    <button
                        className="admin-dashboard-refresh"
                        onClick={refreshDashboard}
                        disabled={refreshing}
                    >
                        {refreshing ? "Refreshing..." : "Refresh Dashboard"}
                    </button>
                </section>

                {error && (
                    <div className="admin-dashboard-error">
                        {error}
                    </div>
                )}

                {loading ? (
                    <p className="admin-dashboard-loading">
                        Loading sales information...
                    </p>
                ) : (
                    <>
                        <section className="sales-statistics">

                            <article className="sales-stat-card">
                                <span>Total Sales</span>
                                <strong>{formatMoney(totalSales)}</strong>
                                <small>All non-cancelled orders</small>
                            </article>

                            <article className="sales-stat-card">
                                <span>Today's Sales</span>
                                <strong>{formatMoney(todaySales)}</strong>
                                <small>Orders placed today</small>
                            </article>

                            <article className="sales-stat-card">
                                <span>This Week</span>
                                <strong>{formatMoney(weeklySales)}</strong>
                                <small>Monday to today</small>
                            </article>

                            <article className="sales-stat-card">
                                <span>This Month</span>
                                <strong>{formatMoney(monthlySales)}</strong>
                                <small>Month to date</small>
                            </article>

                        </section>

                        <section className="admin-order-overview">

                            <article>
                                <span>Total Orders</span>
                                <strong>{orders.length}</strong>
                            </article>

                            <article>
                                <span>Completed Orders</span>
                                <strong>{completedOrders}</strong>
                            </article>

                            <article>
                                <span>Awaiting Driver</span>
                                <strong>{pendingOrders}</strong>
                            </article>

                        </section>

                        <section className="sales-chart-section">

                            <div className="sales-section-heading">
                                <div>
                                    <h2>Weekly Sales Overview</h2>
                                    <p>
                                        Sales recorded over the last seven days
                                    </p>
                                </div>
                            </div>

                            <div className="sales-chart">

                                {chartDays.map(day => (
                                    <div
                                        className="sales-chart-column"
                                        key={day.key}
                                    >
                                        <strong>
                                            {formatMoney(day.amount)}
                                        </strong>

                                        <div className="sales-chart-bar-area">
                                            <div
                                                className="sales-chart-bar"
                                                style={{
                                                    height: `${
                                                        day.amount > 0
                                                            ? Math.max(
                                                                5,
                                                                (day.amount / highestSales) * 100
                                                            )
                                                            : 0
                                                    }%`
                                                }}
                                            />
                                        </div>

                                        <span>{day.label}</span>
                                    </div>
                                ))}

                            </div>
                        </section>

                        <section className="recent-orders-section">

                            <div className="sales-section-heading">
                                <div>
                                    <h2>Recent Orders</h2>
                                    <p>
                                        The five most recently placed orders
                                    </p>
                                </div>

                                <Link to="/admin/orders">
                                    View All Orders
                                </Link>
                            </div>

                            {recentOrders.length === 0 ? (
                                <p className="admin-dashboard-empty">
                                    No orders have been placed yet.
                                </p>
                            ) : (
                                <div className="recent-orders-list">

                                    {recentOrders.map(order => (
                                        <article
                                            className="recent-order-row"
                                            key={order.id}
                                        >
                                            <div>
                                                <strong>
                                                    Order #{order.id}
                                                </strong>
                                                <span>
                                                    {order.customer_name}
                                                </span>
                                            </div>

                                            <div>
                                                <strong>
                                                    {formatMoney(order.total_amount)}
                                                </strong>
                                                <span className={`recent-status status-${order.status}`}>
                                                    {order.status.replaceAll("_", " ")}
                                                </span>
                                            </div>
                                        </article>
                                    ))}

                                </div>
                            )}

                        </section>
                    </>
                )}

            </main>
        </div>
    );
}

export default AdminDashboard;

