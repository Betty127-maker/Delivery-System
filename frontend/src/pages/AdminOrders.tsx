
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./admin-orders.css";

type OrderItem = {
    id: number;
    product_name: string;
    unit_price: string | number;
    quantity: number;
    line_total: string | number;
};

type Order = {
    id: number;
    customer_id: number;
    customer_name: string;
    contact_number: string;
    delivery_address: string;
    delivery_date: string;
    delivery_time: string;
    delivery_notes: string | null;
    total_amount: string | number;
    status: string;
    assigned_driver_id: number | null;
    driver_name: string | null;
    created_at: string;
    items: OrderItem[];
};

type Driver = {
    id: number;
    full_name: string;
    email: string;
};

import { API_URL } from "../api";

const statusOptions = [
    { value: "confirmed", label: "Confirmed" },
    { value: "out_for_delivery", label: "Out for delivery" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" }
];

function formatStatus(status: string) {
    return status.replaceAll("_", " ");
}

function formatMoney(amount: string | number) {
    return new Intl.NumberFormat("en-ZA", {
        style: "currency",
        currency: "ZAR"
    }).format(Number(amount) || 0);
}

function AdminOrders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [drivers, setDrivers] = useState<Driver[]>([]);

    const [selectedDrivers, setSelectedDrivers] = useState<
        Record<number, string>
    >({});

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [savingOrderId, setSavingOrderId] = useState<number | null>(null);

    const loadData = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            setError("Please log in as an administrator.");
            setLoading(false);
            return;
        }

        try {
            const headers = {
                Authorization: `Bearer ${token}`
            };

            const [ordersResponse, driversResponse] = await Promise.all([
                fetch(`${API_URL}/api/orders/admin`, { headers }),
                fetch(`${API_URL}/api/orders/drivers`, { headers })
            ]);

            const ordersData = await ordersResponse.json();
            const driversData = await driversResponse.json();

            if (!ordersResponse.ok) {
                throw new Error(
                    ordersData.message || "Unable to load orders."
                );
            }

            if (!driversResponse.ok) {
                throw new Error(
                    driversData.message || "Unable to load drivers."
                );
            }

            setOrders(Array.isArray(ordersData) ? ordersData : []);
            setDrivers(Array.isArray(driversData) ? driversData : []);

            const driverSelections: Record<number, string> = {};

            for (const order of ordersData as Order[]) {
                driverSelections[order.id] =
                    order.assigned_driver_id?.toString() || "";
            }

            setSelectedDrivers(driverSelections);
            setError("");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load order information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- Start the initial API request from this effect.
        void loadData();
    }, []);

    const refreshOrders = async () => {
        setLoading(true);
        setError("");
        await loadData();
    };

    const assignDriver = async (orderId: number) => {
        const token = localStorage.getItem("token");
        const driverId = Number(selectedDrivers[orderId]);

        if (!token || !driverId) {
            setError("Please select a driver first.");
            return;
        }

        setSavingOrderId(orderId);
        setError("");
        setMessage("");

        try {
            const response = await fetch(
                `${API_URL}/api/orders/${orderId}/assign`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        driver_id: driverId
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to assign driver."
                );
            }

            setMessage(`Driver assigned to order #${orderId}.`);
            await loadData();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to assign driver."
            );
        } finally {
            setSavingOrderId(null);
        }
    };

    const updateStatus = async (
        orderId: number,
        status: string
    ) => {
        const token = localStorage.getItem("token");

        if (!token) {
            setError("Please log in again.");
            return;
        }

        setSavingOrderId(orderId);
        setError("");
        setMessage("");

        try {
            const response = await fetch(
                `${API_URL}/api/orders/${orderId}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ status })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update order status."
                );
            }

            setMessage(`Order #${orderId} status updated.`);
            await loadData();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to update order status."
            );
        } finally {
            setSavingOrderId(null);
        }
    };

    // Dashboard statistics
    const awaitingDriverCount = orders.filter(
        order =>
            order.status === "confirmed" &&
            !order.assigned_driver_id
    ).length;

    const assignedCount = orders.filter(
        order =>
            order.status === "assigned" ||
            order.status === "out_for_delivery"
    ).length;

    const deliveredCount = orders.filter(
        order => order.status === "delivered"
    ).length;

    const totalOrderValue = orders
        .filter(order => order.status !== "cancelled")
        .reduce(
            (total, order) =>
                total + Number(order.total_amount || 0),
            0
        );

    return (
        <div className="admin-orders-page">

            <header className="admin-orders-header">
                <Link to="/admin/dashboard" className="admin-orders-logo">
                    ⭐ Sweets of Stars
                </Link>

                <nav>
                    <Link to="/admin/products">Products</Link>
                </nav>
            </header>

            <main className="admin-orders-content">

                <section className="admin-orders-heading">
                    <div>
                        <p>ADMINISTRATION</p>
                        <h1>Orders Management</h1>
                        <span>
                            Review orders and organise customer deliveries.
                        </span>
                    </div>

                    <button
                        className="refresh-orders-button"
                        onClick={refreshOrders}
                        disabled={loading}
                    >
                        {loading ? "Refreshing..." : "Refresh Orders"}
                    </button>
                </section>

                {error && (
                    <p className="orders-error" role="alert">
                        {error}
                    </p>
                )}

                {message && (
                    <p className="orders-success" role="status">
                        {message}
                    </p>
                )}

                {/* Dashboard Statistics */}
                <section className="order-statistics">

                    <article className="order-stat-card">
                        <span>Total Orders</span>
                        <strong>{orders.length}</strong>
                    </article>

                    <article className="order-stat-card">
                        <span>Awaiting Driver</span>
                        <strong>{awaitingDriverCount}</strong>
                    </article>

                    <article className="order-stat-card">
                        <span>Assigned / On the Way</span>
                        <strong>{assignedCount}</strong>
                    </article>

                    <article className="order-stat-card">
                        <span>Delivered Orders</span>
                        <strong>{deliveredCount}</strong>
                    </article>

                    <article className="order-stat-card">
                        <span>Total Order Value</span>
                        <strong>{formatMoney(totalOrderValue)}</strong>
                    </article>

                </section>

                {/* Customer Orders */}
                <section className="orders-list-section">

                    <div className="orders-list-heading">
                        <h2>Customer Orders</h2>
                        <span>{orders.length} orders</span>
                    </div>

                    {loading ? (
                        <p className="orders-empty">
                            Loading customer orders...
                        </p>
                    ) : orders.length === 0 ? (
                        <div className="orders-empty">
                            <span>📦</span>
                            <h3>No orders yet</h3>
                            <p>
                                Customer orders will appear here after
                                they complete checkout.
                            </p>
                        </div>
                    ) : (
                        <div className="orders-list">

                            {orders.map(order => (
                                <article
                                    className="admin-order-card"
                                    key={order.id}
                                >

                                    <div className="order-card-heading">
                                        <div>
                                            <span className="order-number">
                                                ORDER #{order.id}
                                            </span>

                                            <h3>{order.customer_name}</h3>

                                            <p>
                                                Customer ID: {order.customer_id}
                                            </p>
                                        </div>

                                        <span
                                            className={`order-status status-${order.status}`}
                                        >
                                            {formatStatus(order.status)}
                                        </span>
                                    </div>

                                    <div className="order-information">

                                        <div>
                                            <span>Contact number</span>
                                            <strong>
                                                {order.contact_number}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Delivery date</span>
                                            <strong>
                                                {order.delivery_date}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Delivery time</span>
                                            <strong>
                                                {order.delivery_time}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Order total</span>
                                            <strong>
                                                {formatMoney(order.total_amount)}
                                            </strong>
                                        </div>

                                    </div>

                                    <div className="order-address">
                                        <span>Delivery address</span>
                                        <p>{order.delivery_address}</p>
                                    </div>

                                    <div className="ordered-products">
                                        <h4>Ordered Sweets</h4>

                                        {order.items?.map(item => (
                                            <div
                                                className="ordered-product-row"
                                                key={item.id}
                                            >
                                                <span>
                                                    {item.product_name} × {item.quantity}
                                                </span>

                                                <strong>
                                                    {formatMoney(item.line_total)}
                                                </strong>
                                            </div>
                                        ))}
                                    </div>

                                    {order.delivery_notes && (
                                        <div className="order-notes">
                                            <strong>Customer notes:</strong>
                                            <p>{order.delivery_notes}</p>
                                        </div>
                                    )}

                                    {/* Driver Assignment */}
                                    <div className="driver-assignment">

                                        <div>
                                            <label htmlFor={`driver-${order.id}`}>
                                                Assign delivery driver
                                            </label>

                                            <select
                                                id={`driver-${order.id}`}
                                                value={selectedDrivers[order.id] || ""}
                                                onChange={event =>
                                                    setSelectedDrivers(previous => ({
                                                        ...previous,
                                                        [order.id]: event.target.value
                                                    }))
                                                }
                                                disabled={[
                                                    "delivered",
                                                    "cancelled"
                                                ].includes(order.status)}
                                            >
                                                <option value="">
                                                    Select a driver
                                                </option>

                                                {drivers.map(driver => (
                                                    <option
                                                        key={driver.id}
                                                        value={driver.id}
                                                    >
                                                        {driver.full_name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <button
                                            onClick={() => void assignDriver(order.id)}
                                            disabled={
                                                savingOrderId === order.id ||
                                                drivers.length === 0 ||
                                                ["delivered", "cancelled"].includes(
                                                    order.status
                                                )
                                            }
                                        >
                                            {savingOrderId === order.id
                                                ? "Saving..."
                                                : "Assign Driver"}
                                        </button>

                                    </div>

                                    {/* Order Status */}
                                    <div className="order-status-control">

                                        <label htmlFor={`status-${order.id}`}>
                                            Update order status
                                        </label>

                                        <select
                                            id={`status-${order.id}`}
                                            value=""
                                            onChange={event => {
                                                const newStatus = event.target.value;

                                                if (newStatus) {
                                                    void updateStatus(
                                                        order.id,
                                                        newStatus
                                                    );
                                                }
                                            }}
                                            disabled={
                                                savingOrderId === order.id ||
                                                ["delivered", "cancelled"].includes(
                                                    order.status
                                                )
                                            }
                                        >
                                            <option value="">
                                                Choose a new status
                                            </option>

                                            {statusOptions
                                                .filter(option => {
                                                    if (
                                                        [
                                                            "out_for_delivery",
                                                            "delivered"
                                                        ].includes(option.value) &&
                                                        !order.assigned_driver_id
                                                    ) {
                                                        return false;
                                                    }

                                                    return option.value !== order.status;
                                                })
                                                .map(option => (
                                                    <option
                                                        key={option.value}
                                                        value={option.value}
                                                    >
                                                        {option.label}
                                                    </option>
                                                ))}
                                        </select>

                                    </div>

                                    {order.driver_name && (
                                        <p className="assigned-driver">
                                            Assigned driver:{" "}
                                            <strong>{order.driver_name}</strong>
                                        </p>
                                    )}

                                </article>
                            ))}

                        </div>
                    )}

                </section>

            </main>
        </div>
    );
}

export default AdminOrders;

