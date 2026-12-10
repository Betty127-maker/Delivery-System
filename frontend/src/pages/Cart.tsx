
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./cart.css";
import { getProductImage, isPackagedProduct } from "../productImages";

type CartItem = {
    id: number;
    name: string;
    category: string;
    price: number;
    quantity: number;
};

function Cart() {
    const [cart, setCart] = useState<CartItem[]>(() => {
        try {
            return JSON.parse(localStorage.getItem("cart") || "[]");
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem("cart", JSON.stringify(cart));
    }, [cart]);

    const increaseQuantity = (id: number) => {
        setCart((currentCart) =>
            currentCart.map((item) =>
                item.id === id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            )
        );
    };

    const decreaseQuantity = (id: number) => {
        setCart((currentCart) =>
            currentCart
                .map((item) =>
                    item.id === id
                        ? { ...item, quantity: item.quantity - 1 }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
    };

    const removeItem = (id: number) => {
        setCart((currentCart) =>
            currentCart.filter((item) => item.id !== id)
        );
    };

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const totalPrice = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    return (
        <div className="cart-page">
            <header className="cart-header">
                <Link to="/dashboard" className="cart-logo">
                    Ã¢Â­Â Sweets of Stars
                </Link>

                <nav>
                    <Link to="/products">Shop</Link>
                </nav>
            </header>

            <main className="cart-content">
                <div className="cart-title">
                    <h1>My Shopping Cart Ã°Å¸â€ºâ€™</h1>
                    <p>You have {totalItems} item(s) in your cart.</p>
                </div>

                {cart.length === 0 ? (
                    <section className="empty-cart">
                        <span>Ã°Å¸ÂÂ¬</span>
                        <h2>Your cart is empty!</h2>
                        <p>There are lots of sweet treats waiting for you.</p>
                        <Link to="/products">Explore Sweets</Link>
                    </section>
                ) : (
                    <div className="cart-layout">
                        <section className="cart-items">
                            {cart.map((item) => (
                                <article className="cart-item" key={item.id}>
                                    <div className="cart-item-picture">
                                        <img src={getProductImage(item.category, item.name)}
                                            className={isPackagedProduct(item.name) ? "packaged-product" : undefined}
                                            alt="" />
                                    </div>

                                    <div className="cart-item-info">
                                        <h3>{item.name}</h3>
                                        <p>{item.category}</p>
                                        <strong>
                                            R {(item.price * item.quantity).toFixed(2)}
                                        </strong>
                                    </div>

                                    <div className="quantity-controls">
                                        <button
                                            onClick={() => decreaseQuantity(item.id)}
                                            aria-label={`Decrease ${item.name} quantity`}
                                        >
                                            Ã¢Ë†â€™
                                        </button>

                                        <span>{item.quantity}</span>

                                        <button
                                            onClick={() => increaseQuantity(item.id)}
                                            aria-label={`Increase ${item.name} quantity`}
                                        >
                                            +
                                        </button>
                                    </div>

                                    <button
                                        className="remove-item"
                                        onClick={() => removeItem(item.id)}
                                    >
                                        Remove
                                    </button>
                                </article>
                            ))}
                        </section>

                        <aside className="cart-summary">
                            <h2>Order Summary</h2>

                            <div className="summary-row">
                                <span>Total items</span>
                                <span>{totalItems}</span>
                            </div>

                            <div className="summary-row">
                                <span>Subtotal</span>
                                <span>R {totalPrice.toFixed(2)}</span>
                            </div>

                            <div className="summary-total">
                                <span>Total</span>
                                <strong>R {totalPrice.toFixed(2)}</strong>
                            </div>

                            <p className="delivery-note">
                                Delivery charges will be confirmed at checkout.
                            </p>

                           <Link to="/checkout" className="checkout-button">
    Proceed to Checkout
</Link>

                            <Link to="/products" className="continue-shopping">
                                Continue Shopping
                            </Link>
                        </aside>
                    </div>
                )}
            </main>
        </div>
    );
}

export default Cart;
