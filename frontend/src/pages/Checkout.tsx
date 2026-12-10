
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import "./checkout.css";

type CartItem = {
    id: number;
    name: string;
    price: number;
    quantity: number;
};

import { API_URL } from "../api";

const DELIVERY_FEE = 25;

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getStoredCart(): CartItem[] {
    try {
        const savedCart = JSON.parse(
            localStorage.getItem("cart") || "[]"
        );

        if (!Array.isArray(savedCart)) {
            return [];
        }

        return savedCart.filter((item): item is CartItem => {
            return (
                item !== null &&
                typeof item === "object" &&
                Number.isFinite(Number(item.id)) &&
                typeof item.name === "string" &&
                Number.isFinite(Number(item.price)) &&
                Number.isFinite(Number(item.quantity)) &&
                Number(item.quantity) > 0
            );
        }).map((item) => ({
            id: Number(item.id),
            name: item.name,
            price: Number(item.price),
            quantity: Number(item.quantity)
        }));
    } catch {
        return [];
    }
}

function getStoredUserName() {
    try {
        const user = JSON.parse(
            localStorage.getItem("user") || "null"
        );

        return user?.full_name || "";
    } catch {
        return "";
    }
}

function Checkout() {
    const [cart, setCart] = useState<CartItem[]>(getStoredCart);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [orderPlaced, setOrderPlaced] = useState(false);
    const [orderNumber, setOrderNumber] = useState<string | number | null>(
        null
    );

    const [fullName, setFullName] = useState(getStoredUserName);
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [deliveryDate, setDeliveryDate] = useState("");
    const [deliveryTime, setDeliveryTime] = useState("");
    const [notes, setNotes] = useState("");
    const [message, setMessage] = useState("");

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    // Calculate the products subtotal.
    const totalPrice = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    // Add the flat delivery fee.
    const grandTotal = totalPrice + DELIVERY_FEE;

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        if (cart.length === 0) {
            setMessage("Your cart is empty. Please add products first.");
            return;
        }

        if (
            !fullName.trim() ||
            !phone.trim() ||
            !address.trim() ||
            !deliveryDate ||
            !deliveryTime
        ) {
            setMessage("Please complete all required delivery details.");
            return;
        }

        if (deliveryDate < getTodayDate()) {
            setMessage("Please choose today or a future delivery date.");
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            setMessage("Please log in before placing an order.");
            return;
        }

        setIsSubmitting(true);
        setMessage("");

        try {
            const response = await fetch(`${API_URL}/api/orders`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    customer_name: fullName.trim(),
                    contact_number: phone.trim(),
                    delivery_address: address.trim(),
                    delivery_date: deliveryDate,
                    delivery_time: deliveryTime,
                    delivery_notes: notes.trim(),
                    items: cart.map((item) => ({
                        id: item.id,
                        quantity: item.quantity
                    }))
                })
            });

            const data: {
                message?: string;
                order?: {
                    id?: string | number;
                };
            } = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to place your order. Please try again."
                );
            }

            localStorage.removeItem("cart");

            setOrderNumber(data.order?.id ?? null);
            setCart([]);
            setOrderPlaced(true);
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (orderPlaced) {
        return (
            <div className="checkout-page">
                <header className="checkout-header">
                    <Link to="/dashboard">⭐ Sweets of Stars</Link>
                </header>

                <main className="checkout-confirmation">
                    <div className="confirmation-icon">✓</div>
                    <h1>Order placed successfully!</h1>

                    <p>
                        Thank you for ordering from Sweets of Stars.
                        Your order has been received.
                    </p>

                    {orderNumber !== null && (
                        <p className="confirmation-order-number">
                            Order number: <strong>#{orderNumber}</strong>
                        </p>
                    )}

                    <p>
                        You can check your order and delivery updates
                        from your customer account.
                    </p>

                    <div className="confirmation-actions">
                        <Link to="/orders">View My Orders</Link>
                        <Link to="/products">Continue Shopping</Link>
                    </div>
                </main>
            </div>
        );
    }

    if (cart.length === 0) {
        return (
            <div className="checkout-page">
                <header className="checkout-header">
                    <Link to="/dashboard">⭐ Sweets of Stars</Link>
                </header>

                <main className="checkout-empty">
                    <h1>Your cart is empty</h1>
                    <p>Add some sweets before proceeding to checkout.</p>
                    <Link to="/products">Browse Sweets</Link>
                </main>
            </div>
        );
    }

    return (
        <div className="checkout-page">
            <header className="checkout-header">
                <Link to="/dashboard">⭐ Sweets of Stars</Link>

                <nav>
                    <Link to="/products">Shop</Link>
                    <Link to="/cart">Back to Cart</Link>
                </nav>
            </header>

            <main className="checkout-content">
                <div className="checkout-heading">
                    <h1>Delivery Checkout</h1>
                    <p>
                        Where and when would you like your sweets delivered?
                    </p>
                </div>

                <div className="checkout-layout">
                    <form
                        className="delivery-form"
                        onSubmit={handleSubmit}
                    >
                        <h2>Delivery Information</h2>

                        <label htmlFor="fullName">Full name</label>
                        <input
                            id="fullName"
                            type="text"
                            value={fullName}
                            onChange={(event) =>
                                setFullName(event.target.value)
                            }
                            placeholder="Enter your full name"
                            required
                        />

                        <label htmlFor="phone">Contact number</label>
                        <input
                            id="phone"
                            type="tel"
                            value={phone}
                            onChange={(event) =>
                                setPhone(event.target.value)
                            }
                            placeholder="Enter your phone number"
                            required
                        />

                        <label htmlFor="address">Delivery address</label>
                        <textarea
                            id="address"
                            value={address}
                            onChange={(event) =>
                                setAddress(event.target.value)
                            }
                            placeholder="Street address, suburb, city and any helpful directions"
                            rows={3}
                            required
                        />

                        <h2 className="schedule-heading">
                            Delivery Schedule
                        </h2>

                        <label htmlFor="deliveryDate">
                            Preferred delivery date
                        </label>
                        <input
                            id="deliveryDate"
                            type="date"
                            min={getTodayDate()}
                            value={deliveryDate}
                            onChange={(event) =>
                                setDeliveryDate(event.target.value)
                            }
                            required
                        />

                        <label htmlFor="deliveryTime">
                            Preferred delivery time
                        </label>
                        <select
                            id="deliveryTime"
                            value={deliveryTime}
                            onChange={(event) =>
                                setDeliveryTime(event.target.value)
                            }
                            required
                        >
                            <option value="">Choose a time slot</option>
                            <option value="09:00-11:00">
                                09:00 – 11:00
                            </option>
                            <option value="11:00-13:00">
                                11:00 – 13:00
                            </option>
                            <option value="13:00-15:00">
                                13:00 – 15:00
                            </option>
                            <option value="15:00-17:00">
                                15:00 – 17:00
                            </option>
                        </select>

                        <label htmlFor="notes">
                            Order notes (optional)
                        </label>
                        <textarea
                            id="notes"
                            value={notes}
                            onChange={(event) =>
                                setNotes(event.target.value)
                            }
                            placeholder="Any extra delivery instructions?"
                            rows={3}
                        />

                        <button
                            type="submit"
                            className="place-order-button"
                            disabled={isSubmitting}
                        >
                            {isSubmitting
                                ? "Submitting..."
                                : `Place Order - R ${grandTotal.toFixed(2)}`}
                        </button>

                        {message && (
                            <p
                                className="checkout-message"
                                role="alert"
                            >
                                {message}
                            </p>
                        )}
                    </form>

                    <aside className="checkout-summary">
                        <h2>Your Order</h2>

                        {cart.map((item) => (
                            <div
                                className="checkout-product"
                                key={item.id}
                            >
                                <span>
                                    {item.name} × {item.quantity}
                                </span>
                                <strong>
                                    R {(
                                        item.price * item.quantity
                                    ).toFixed(2)}
                                </strong>
                            </div>
                        ))}

                        <div className="checkout-total">
                            <span>Items ({totalItems})</span>
                            <strong>
                                R {totalPrice.toFixed(2)}
                            </strong>
                        </div>

                        <div className="checkout-total">
                            <span>Delivery fee</span>
                            <strong>
                                R {DELIVERY_FEE.toFixed(2)}
                            </strong>
                        </div>

                        <div className="checkout-grand-total">
                            <span>Total to pay</span>
                            <strong>
                                R {grandTotal.toFixed(2)}
                            </strong>
                        </div>

                        <p className="checkout-delivery-note">
                            A flat delivery fee of R25.00 applies
                            to every order.
                        </p>

                        <Link to="/cart">Edit Cart</Link>
                    </aside>
                </div>
            </main>
        </div>
    );
}

export default Checkout;
