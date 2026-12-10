
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./auth.css";

import { API_URL } from "../api";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setMessage("");

        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email.trim(),
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Login failed. Please check your details.");
                return;
            }

            if (!data.token || !data.user) {
                setMessage("The server returned an invalid login response.");
                return;
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            if (data.user.role === "admin") {
                navigate("/admin/dashboard");
            } else if (data.user.role === "driver") {
                navigate("/driver/dashboard");
            } else if (data.user.role === "customer") {
                navigate("/");
            } else {
                setMessage("Your account role is not recognised.");
                localStorage.removeItem("token");
                localStorage.removeItem("user");
            }

        } catch {
            setMessage(
                "Unable to connect to the server. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page login-page">
            <div className="auth-card">

                <div className="auth-brand">
                    <div className="auth-brand-icon">★</div>
                    <div className="auth-logo">
                        SWEETS <span>OF STARS</span>
                    </div>
                    <p className="auth-tagline">
                        Taste To Be A Star.
                    </p>
                </div>

                <div className="auth-heading">
                    <span className="auth-welcome">WELCOME BACK</span>
                    <h1>Sign In</h1>
                    <p>
                        Welcome back! Sign in to continue to your account.
                    </p>
                </div>

                <form onSubmit={handleLogin} className="auth-form">

                    <div className="auth-field">
                        <label htmlFor="loginEmail">
                            Email Address
                        </label>

                        <div className="auth-input-wrapper">
                            <span className="auth-input-icon">✉</span>
                            <input
                                id="loginEmail"
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                                required
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <div className="auth-field">
                        <label htmlFor="loginPassword">
                            Password
                        </label>

                        <div className="auth-input-wrapper">
                            <span className="auth-input-icon">●</span>
                            <input
                                id="loginPassword"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="current-password"
                                required
                                disabled={loading}
                            />

                            <button
                                type="button"
                                className="auth-password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                                disabled={loading}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    {message && (
                        <div className="auth-error" role="alert">
                            <span>!</span>
                            {message}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="auth-spinner"></span>
                                Signing you in...
                            </>
                        ) : (
                            <>
                                Sign In
                                <span>→</span>
                            </>
                        )}
                    </button>

                </form>

                <div className="auth-divider">
                    <span>OR</span>
                </div>

                <p className="auth-switch">
                    Don't have an account?
                    <Link to="/register">
                        Create an account
                    </Link>
                </p>

                <div className="auth-footer">
                    <span>★</span> Made with sweetness at Sweets Of Stars
                </div>

            </div>
        </div>
    );
}

export default Login;
