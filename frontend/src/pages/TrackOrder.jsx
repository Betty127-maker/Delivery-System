
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./track-order.css";

import { API_URL } from "../api";

function TrackOrder() {
    const location = useLocation();
    const selectedOrderId = location.state?.orderId;

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [selectedId, setSelectedId] = useState(
        selectedOrderId ? String(selectedOrderId) : ""
    );
    const [lastUpdated, setLastUpdated] = useState(null);

    useEffect(() => {
        let isMounted = true;
        let isFirstLoad = true;

        const fetchOrders = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                if (isMounted) {
                    setMessage("Please log in to track your deliveries.");
                    setLoading(false);
                }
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
                    throw new Error(
                        data.message || "Unable to load your orders."
                    );
                }

                if (!Array.isArray(data)) {
                    throw new Error("Invalid order information received.");
                }

                if (!isMounted) return;

                setOrders(data);
                setLastUpdated(new Date());
                setMessage("");

                if (selectedOrderId) {
                    const matchingOrder = data.find(
                        order => String(order.id) === String(selectedOrderId)
                    );

                    if (!matchingOrder) {
                        setMessage("That order could not be found.");
                    }
                } else {
                    setSelectedId(currentId => {
                        const stillExists = data.some(
                            order => String(order.id) === currentId
                        );

                        if (stillExists) return currentId;

                        return data.length > 0
                            ? String(data[0].id)
                            : "";
                    });
                }

            } catch (error) {
                if (isMounted && isFirstLoad) {
                    setMessage(
                        error.message || "Could not connect to the server."
                    );
                }
            } finally {
                if (isMounted && isFirstLoad) {
                    setLoading(false);
                    isFirstLoad = false;
                }
            }
        };

        // Load orders immediately.
        fetchOrders();

        // Refresh orders automatically every 15 seconds.
        const refreshInterval = setInterval(fetchOrders, 15000);

        return () => {
            isMounted = false;
            clearInterval(refreshInterval);
        };
    }, [selectedOrderId]);

    const selectedOrder = orders.find(
        order => String(order.id) === String(selectedId)
    );

    const formatStatus = (status) => {
        const statuses = {
            confirmed: "Order Confirmed",
            assigned: "Driver Assigned",
            out_for_delivery: "Out for Delivery",
            delivered: "Delivered",
            cancelled: "Cancelled"
        };

        return statuses[status] || status;
    };

    const getStatusMessage = (status) => {
        const messages = {
            confirmed: "Your order has been received and confirmed.",
            assigned: "A driver has been assigned to your order.",
            out_for_delivery: "Your order is on its way!",
            delivered: "Your order has been successfully delivered.",
            cancelled: "This order has been cancelled."
        };

        return messages[status] || "Your order status is being updated.";
    };

    const statusSteps = [
        { value: "confirmed", label: "Order Confirmed" },
        { value: "assigned", label: "Driver Assigned" },
        { value: "out_for_delivery", label: "Out for Delivery" },
        { value: "delivered", label: "Delivered" }
    ];

    const currentStep = selectedOrder
        ? statusSteps.findIndex(
            step => step.value === selectedOrder.status
        )
        : -1;

    return (
        <div className="track-page">
            <header className="track-header">
                <div>
                    <h1>Track Your Delivery</h1>
                    <p>Follow your Sweets of Stars order.</p>
                </div>

                <Link to="/dashboard" className="track-back-button">
                    Back to Dashboard
                </Link>
            </header>

            {loading && (
                <div className="track-message">
                    Loading your deliveries...
                </div>
            )}

            {!loading && message && (
                <div className="track-error">
                    {message}
                </div>
            )}

            {!loading && !message && orders.length === 0 && (
                <div className="track-empty">
                    <h2>No orders found</h2>
                    <p>You have not placed any orders yet.</p>
                    <Link to="/products" className="track-main-button">
                        Browse Sweets
                    </Link>
                </div>
            )}

            {!loading && orders.length > 0 && (
                <div className="track-content">
                    <section className="track-selector">
                        <label htmlFor="order-select">
                            Select an order to track
                        </label>

                        <select
                            id="order-select"
                            value={selectedId}
                            onChange={(e) => setSelectedId(e.target.value)}
                        >
                            {orders.map(order => (
                                <option
                                    key={order.id}
                                    value={String(order.id)}
                                >
                                    Order #{order.id}
                                </option>
                            ))}
                        </select>
                    </section>

                    {selectedOrder && (
                        <section className="tracking-card">
                            <div className="tracking-card-header">
                                <div>
                                    <h2>Order #{selectedOrder.id}</h2>
                                    <p>
                                        Delivery date: {selectedOrder.delivery_date}
                                    </p>
                                </div>

                                <span
                                    className={`tracking-status status-${selectedOrder.status}`}
                                >
                                    {formatStatus(selectedOrder.status)}
                                </span>
                            </div>

                            <div className="tracking-progress">
                                <h3>Delivery Progress</h3>

                                {selectedOrder.status === "cancelled" ? (
                                    <p className="cancelled-message">
                                        This order has been cancelled.
                                    </p>
                                ) : (
                                    <div className="tracking-steps">
                                        {statusSteps.map((step, index) => {
                                            const completed =
                                                currentStep >= index;

                                            return (
                                                <div
                                                    className={`tracking-step ${completed ? "completed" : ""}`}
                                                    key={step.value}
                                                >
                                                    <div className="step-circle">
                                                        {completed ? "✓" : index + 1}
                                                    </div>

                                                    <span>{step.label}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            <div className="tracking-information">
                                <h3>Delivery Information</h3>

                                <p>
                                    <strong>Delivery time:</strong>{" "}
                                    {selectedOrder.delivery_time}
                                </p>

                                <p>
                                    <strong>Delivery address:</strong>{" "}
                                    {selectedOrder.delivery_address}
                                </p>

                                <p>
                                    <strong>Assigned driver:</strong>{" "}
                                    {selectedOrder.driver_name || "Waiting for driver assignment"}
                                </p>

                                <p>
                                    <strong>Current status:</strong>{" "}
                                    {formatStatus(selectedOrder.status)}
                                </p>
                            </div>

                            <div className="tracking-update">
                                <h3>Delivery Update</h3>
                                <p>
                                    {getStatusMessage(selectedOrder.status)}
                                </p>
                            </div>

                            <p className="last-updated">
                                {lastUpdated
                                    ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
                                    : "Waiting for updates..."}
                            </p>

                            <Link
                                to="/orders"
                                className="track-main-button"
                            >
                                View All My Orders
                            </Link>
                        </section>
                    )}
                </div>
            )}
        </div>
    );
}

export default TrackOrder;

