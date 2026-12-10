
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./my-orders.css";

import { API_URL } from "../api";

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    useEffect(() => {
        const fetchOrders = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                setMessage("Please log in to view your orders.");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(
                    `${API_URL}/api/orders/my-orders`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    setMessage(
                        data.message || "Unable to load your orders."
                    );
                    setLoading(false);
                    return;
                }

                setOrders(Array.isArray(data) ? data : []);

            } catch (error) {
                setMessage(
                    "Could not connect to the server. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const formatMoney = (amount) => {
        return new Intl.NumberFormat("en-ZA", {
            style: "currency",
            currency: "ZAR"
        }).format(Number(amount) || 0);
    };

    const formatStatus = (status) => {
        const statuses = {
            confirmed: "Confirmed",
            assigned: "Driver Assigned",
            out_for_delivery: "Out for Delivery",
            delivered: "Delivered",
            cancelled: "Cancelled"
        };

        return statuses[status] || status;
    };

    return (
        <div className="my-orders-page">
            <div className="my-orders-header">
                <div>
                    <h1>My Orders</h1>
                    <p>View your orders and delivery updates.</p>
                </div>

                <Link to="/dashboard" className="orders-back-button">
                    Back to Dashboard
                </Link>
            </div>

            {loading && (
                <div className="orders-message">
                    Loading your orders...
                </div>
            )}

            {!loading && message && (
                <div className="orders-error" role="alert">
                    {message}
                </div>
            )}

            {!loading && !message && orders.length === 0 && (
                <div className="orders-empty">
                    <h2>No orders yet</h2>
                    <p>
                        You have not placed any orders yet.
                    </p>
                    <Link to="/products" className="orders-shop-button">
                        Browse Sweets
                    </Link>
                </div>
            )}

            {!loading && !message && orders.length > 0 && (
                <div className="orders-list">
                    {orders.map((order) => (
                        <div className="my-order-card" key={order.id}>
                            <div className="my-order-top">
                                <div>
                                    <h2>Order #{order.id}</h2>
                                    <p>
                                        Placed:{" "}
                                        {new Date(order.created_at).toLocaleDateString()}
                                    </p>
                                </div>

                                <span
                                    className={`order-status status-${order.status}`}
                                >
                                    {formatStatus(order.status)}
                                </span>
                            </div>

                            <div className="my-order-details">
                                <p>
                                    <strong>Delivery date:</strong>{" "}
                                    {order.delivery_date}
                                </p>

                                <p>
                                    <strong>Delivery time:</strong>{" "}
                                    {order.delivery_time}
                                </p>

                                <p>
                                    <strong>Delivery address:</strong>{" "}
                                    {order.delivery_address}
                                </p>

                                <p>
                                    <strong>Driver:</strong>{" "}
                                    {order.driver_name || "Not assigned yet"}
                                </p>
                            </div>

                            <div className="my-order-items">
                                <h3>Order Items</h3>

                                {Array.isArray(order.items) &&
                                    order.items.map((item) => (
                                        <div
                                            className="my-order-item"
                                            key={item.id}
                                        >
                                            <span>
                                                {item.product_name} × {item.quantity}
                                            </span>

                                            <span>
                                                {formatMoney(item.line_total)}
                                            </span>
                                        </div>
                                    ))}
                            </div>

                            <div className="my-order-total">
                                <strong>Total</strong>
                                <strong>
                                    {formatMoney(order.total_amount)}
                                </strong>
                            </div>

                            <Link
                                to="/track-order"
                                state={{ orderId: order.id }}
                                className="track-order-button"
                            >
                                Track Delivery
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default MyOrders;
