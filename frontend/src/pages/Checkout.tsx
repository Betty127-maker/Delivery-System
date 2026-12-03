
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import "./checkout.css";

type CartItem = {
    id: number;
    name: string;
    price: number;
    quantity: number;
};

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function Checkout() {
    const cart: CartItem[] = JSON.parse(
        localStorage.getItem("cart") || "[]"
    );

    const user = JSON.parse(localStorage.getItem("user") || "null");

    const [fullName, setFullName] = useState(user?.full_name || "");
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

    const totalPrice = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (cart.length === 0) {
            setMessage("Your cart is empty. Please add products first.");
            return;
        }

        setMessage(
            "Your delivery details are ready. The next step is connecting order submission to the backend."
        );
    };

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
                    <p>Where and when would you like your sweets delivered?</p>
                </div>

                <div className="checkout-layout">
                    <form className="delivery-form" onSubmit={handleSubmit}>
                        <h2>Delivery Information</h2>

                        <label htmlFor="fullName">Full name</label>
                        <input
                            id="fullName"
                            type="text"
                            value={fullName}
                            onChange={(event) => setFullName(event.target.value)}
                            placeholder="Enter your full name"
                            required
                        />

                        <label htmlFor="phone">Contact number</label>
                        <input
                            id="phone"
                            type="tel"
                            value={phone}
                            onChange={(event) => setPhone(event.target.value)}
                            placeholder="Enter your phone number"
                            required
                        />

                        <label htmlFor="address">Delivery address</label>
                        <textarea
                            id="address"
                            value={address}
                            onChange={(event) => setAddress(event.target.value)}
                            placeholder="Street address, suburb, city and any helpful directions"
                            rows={3}
                            required
                        />

                        <h2 className="schedule-heading">Delivery Schedule</h2>

                        <label htmlFor="deliveryDate">Preferred delivery date</label>
                        <input
                            id="deliveryDate"
                            type="date"
                            min={getTodayDate()}
                            value={deliveryDate}
                            onChange={(event) => setDeliveryDate(event.target.value)}
                            required
                        />

                        <label htmlFor="deliveryTime">Preferred delivery time</label>
                        <select
                            id="deliveryTime"
                            value={deliveryTime}
                            onChange={(event) => setDeliveryTime(event.target.value)}
                            required
                        >
                            <option value="">Choose a time slot</option>
                            <option value="09:00-11:00">09:00 – 11:00</option>
                            <option value="11:00-13:00">11:00 – 13:00</option>
                            <option value="13:00-15:00">13:00 – 15:00</option>
                            <option value="15:00-17:00">15:00 – 17:00</option>
                        </select>

                        <label htmlFor="notes">Order notes (optional)</label>
                        <textarea
                            id="notes"
                            value={notes}
                            onChange={(event) => setNotes(event.target.value)}
                            placeholder="Any extra delivery instructions?"
                            rows={3}
                        />

                        <button type="submit" className="place-order-button">
                            Continue with Order
                        </button>

                        {message && (
                            <p className="checkout-message" role="status">
                                {message}
                            </p>
                        )}
                    </form>

                    <aside className="checkout-summary">
                        <h2>Your Order</h2>

                        {cart.map((item) => (
                            <div className="checkout-product" key={item.id}>
                                <span>
                                    {item.name} × {item.quantity}
                                </span>
                                <strong>
                                    R {(item.price * item.quantity).toFixed(2)}
                                </strong>
                            </div>
                        ))}

                        <div className="checkout-total">
                            <span>Items ({totalItems})</span>
                            <strong>R {totalPrice.toFixed(2)}</strong>
                        </div>

                        <p>
                            Delivery charges will be confirmed by Sweets of Stars.
                        </p>

                        <Link to="/cart">Edit Cart</Link>
                    </aside>
                </div>
            </main>
        </div>
    );
}

export default Checkout;
