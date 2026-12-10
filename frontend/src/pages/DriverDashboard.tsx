
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./driver-dashboard.css";

import { API_URL } from "../api";

type DeliveryItem = {
    id: number;
    product_name: string;
    quantity: number;
    line_total: number | string;
};

type Delivery = {
    id: number;
    customer_name: string;
    contact_number: string;
    delivery_address: string;
    delivery_date: string;
    delivery_time: string;
    delivery_notes: string | null;
    total_amount: number | string;
    status: string;
    items: DeliveryItem[];
};

type DeliveryFilter =
    | "all"
    | "assigned"
    | "out_for_delivery"
    | "delivered";

type DeliveryUpdateStatus = "out_for_delivery" | "delivered";

function getDriverName(): string {
    try {
        const user = JSON.parse(
            localStorage.getItem("user") || "null"
        );

        return user?.full_name || "Driver";
    } catch {
        return "Driver";
    }
}

function formatDeliveryDate(date: string): string {
    if (!date) return "Not specified";

    const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
        return date;
    }

    return parsedDate.toLocaleDateString("en-ZA", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function formatStatus(status: string): string {
    return status.replace(/_/g, " ");
}

function DriverDashboard() {
    const navigate = useNavigate();

    const [deliveries, setDeliveries] = useState<Delivery[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [savingId, setSavingId] = useState<number | null>(null);
    const [activeFilter, setActiveFilter] =
        useState<DeliveryFilter>("all");

    const driverName = getDriverName();

    // Log out and return to the login page.
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
    };

    const loadDeliveries = useCallback(async (showLoading = true) => {
        const token = localStorage.getItem("token");

        if (!token) {
            setError("Please log in to view your deliveries.");
            setLoading(false);
            return;
        }

        if (showLoading) {
            setLoading(true);
        }

        setError("");

        try {
            const response = await fetch(
                `${API_URL}/api/orders/driver`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load deliveries."
                );
            }

            const deliveryList: Delivery[] = Array.isArray(data)
                ? data
                : data.deliveries;

            if (!Array.isArray(deliveryList)) {
                throw new Error(
                    "The server returned an unexpected delivery list."
                );
            }

            setDeliveries(deliveryList);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load deliveries."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadDeliveries();
    }, [loadDeliveries]);

    const updateDeliveryStatus = async (
        deliveryId: number,
        status: DeliveryUpdateStatus
    ) => {
        if (savingId !== null) return;

        if (status === "delivered") {
            const confirmed = window.confirm(
                `Are you sure you want to mark order #${deliveryId} as delivered?`
            );

            if (!confirmed) return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            setError("Please log in again.");
            return;
        }

        setSavingId(deliveryId);
        setError("");
        setMessage("");

        try {
            const response = await fetch(
                `${API_URL}/api/orders/${deliveryId}/driver-status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ status })
                }
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update delivery."
                );
            }

            setMessage(`Order #${deliveryId} updated successfully.`);

            await loadDeliveries(false);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to update delivery."
            );
        } finally {
            setSavingId(null);
        }
    };

    const pendingDeliveries = deliveries.filter(
        delivery => delivery.status === "assigned"
    ).length;

    const activeDeliveries = deliveries.filter(
        delivery => delivery.status === "out_for_delivery"
    ).length;

    const completedDeliveries = deliveries.filter(
        delivery => delivery.status === "delivered"
    ).length;

    const filteredDeliveries = useMemo(() => {
        if (activeFilter === "all") {
            return deliveries;
        }

        return deliveries.filter(
            delivery => delivery.status === activeFilter
        );
    }, [deliveries, activeFilter]);

    const filters: {
        value: DeliveryFilter;
        label: string;
        count: number;
    }[] = [
        {
            value: "all",
            label: "All",
            count: deliveries.length
        },
        {
            value: "assigned",
            label: "Assigned",
            count: pendingDeliveries
        },
        {
            value: "out_for_delivery",
            label: "Out for Delivery",
            count: activeDeliveries
        },
        {
            value: "delivered",
            label: "Delivered",
            count: completedDeliveries
        }
    ];

    return (
        <div className="driver-dashboard">
            <header className="driver-header">
                <Link to="/driver/dashboard" className="driver-logo">
                    ⭐ Sweets of Stars
                </Link>

                <div className="driver-header-right">
                    <a
                        href="#my-deliveries"
                        className="driver-portal-link"
                    >
                        My Deliveries
                    </a>

                    <button
                        type="button"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </header>

            <main className="driver-content">
                <section className="driver-welcome">
                    <div>
                        <p>DRIVER DASHBOARD</p>
                        <h1>Welcome, {driverName}!</h1>
                        <span>
                            Here are the deliveries assigned to you.
                        </span>
                    </div>

                    <div className="driver-welcome-icon">🚚</div>
                </section>

                {error && (
                    <p className="driver-error" role="alert">
                        {error}
                    </p>
                )}

                {message && (
                    <p className="driver-success" role="status">
                        {message}
                    </p>
                )}

                <section className="driver-statistics">
                    <article>
                        <span>Assigned</span>
                        <strong>{pendingDeliveries}</strong>
                    </article>

                    <article>
                        <span>Out for Delivery</span>
                        <strong>{activeDeliveries}</strong>
                    </article>

                    <article>
                        <span>Delivered</span>
                        <strong>{completedDeliveries}</strong>
                    </article>
                </section>

                <section
                    className="driver-deliveries-section"
                    id="my-deliveries"
                >
                    <div className="driver-section-heading">
                        <div>
                            <h2>My Deliveries</h2>
                            <p>
                                Orders assigned to your driver account.
                            </p>
                        </div>

                        <button
                            onClick={() => {
                                setMessage("");
                                void loadDeliveries();
                            }}
                            disabled={loading}
                        >
                            {loading ? "Refreshing..." : "↻ Refresh"}
                        </button>
                    </div>

                    <div
                        className="driver-filter-list"
                        aria-label="Filter deliveries by status"
                    >
                        {filters.map(filter => (
                            <button
                                key={filter.value}
                                type="button"
                                className={`driver-filter-button ${
                                    activeFilter === filter.value
                                        ? "active"
                                        : ""
                                }`}
                                aria-pressed={
                                    activeFilter === filter.value
                                }
                                onClick={() =>
                                    setActiveFilter(filter.value)
                                }
                            >
                                {filter.label}
                                <span>{filter.count}</span>
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <p className="driver-empty">
                            Loading your deliveries...
                        </p>
                    ) : deliveries.length === 0 ? (
                        <div className="driver-empty">
                            <span>📦</span>
                            <h3>No deliveries assigned yet</h3>
                            <p>
                                New delivery assignments will appear here.
                            </p>
                        </div>
                    ) : filteredDeliveries.length === 0 ? (
                        <div className="driver-empty">
                            <span>📋</span>
                            <h3>No {formatStatus(activeFilter)} deliveries</h3>
                            <p>
                                Try selecting another status filter.
                            </p>
                        </div>
                    ) : (
                        <div className="driver-delivery-list">
                            {filteredDeliveries.map(delivery => (
                                <article
                                    className="driver-delivery-card"
                                    key={delivery.id}
                                >
                                    <div className="driver-delivery-heading">
                                        <div>
                                            <span>ORDER #{delivery.id}</span>
                                            <h3>{delivery.customer_name}</h3>
                                        </div>

                                        <span
                                            className={`driver-status status-${delivery.status}`}
                                        >
                                            {formatStatus(delivery.status)}
                                        </span>
                                    </div>

                                    <div className="driver-delivery-details">
                                        <div>
                                            <span>Delivery date</span>
                                            <strong>
                                                {formatDeliveryDate(
                                                    delivery.delivery_date
                                                )}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Time slot</span>
                                            <strong>
                                                {delivery.delivery_time}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="driver-customer-info">
                                        <h4>Customer Information</h4>

                                        <p>
                                            <strong>Contact:</strong>{" "}
                                            <a href={`tel:${delivery.contact_number}`}>
                                                {delivery.contact_number}
                                            </a>
                                        </p>

                                        <p>
                                            <strong>Address:</strong>{" "}
                                            {delivery.delivery_address}
                                        </p>
                                    </div>

                                    <div className="driver-order-items">
                                        <h4>Order Items</h4>

                                        {(delivery.items || []).map(item => (
                                            <div key={item.id}>
                                                <span>
                                                    {item.product_name} × {item.quantity}
                                                </span>

                                                <strong>
                                                    R {Number(item.line_total).toFixed(2)}
                                                </strong>
                                            </div>
                                        ))}
                                    </div>

                                    {delivery.delivery_notes && (
                                        <div className="driver-notes">
                                            <strong>Delivery notes</strong>
                                            <p>{delivery.delivery_notes}</p>
                                        </div>
                                    )}

                                    <div className="driver-order-total">
                                        <span>Order total</span>
                                        <strong>
                                            R {Number(delivery.total_amount).toFixed(2)}
                                        </strong>
                                    </div>

                                    {delivery.status === "assigned" && (
                                        <button
                                            className="driver-action-button"
                                            disabled={savingId !== null}
                                            onClick={() =>
                                                void updateDeliveryStatus(
                                                    delivery.id,
                                                    "out_for_delivery"
                                                )
                                            }
                                        >
                                            {savingId === delivery.id
                                                ? "Updating..."
                                                : "Start Delivery"}
                                        </button>
                                    )}

                                    {delivery.status === "out_for_delivery" && (
                                        <button
                                            className="driver-action-button"
                                            disabled={savingId !== null}
                                            onClick={() =>
                                                void updateDeliveryStatus(
                                                    delivery.id,
                                                    "delivered"
                                                )
                                            }
                                        >
                                            {savingId === delivery.id
                                                ? "Updating..."
                                                : "Mark as Delivered"}
                                        </button>
                                    )}

                                    {delivery.status === "delivered" && (
                                        <p className="driver-completed">
                                            ✓ Delivery completed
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

export default DriverDashboard;

