
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./auth.css";

import { API_URL } from "../api";

function Register() {
    const navigate = useNavigate();

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const passwordsMatch =
        confirmPassword.length > 0 &&
        password === confirmPassword;

    const handleRegister = async (
        e: FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();
        setMessage("");

        if (fullName.trim().length < 2) {
            setMessage("Please enter your full name.");
            return;
        }

        if (password.length < 8) {
            setMessage("Your password must be at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setMessage("Your passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                `${API_URL}/api/auth/register`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        full_name: fullName.trim(),
                        email: email.trim(),
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(
                    data.message || "Registration failed. Please try again."
                );
                return;
            }

            if (!data.token || !data.user) {
                setMessage(
                    "Your account was created, but the server returned an invalid login response. Please try logging in."
                );
                return;
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem(
                "user",
                JSON.stringify(data.user)
            );

            navigate("/");

        } catch {
            setMessage(
                "Unable to connect to the server. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page register-page">
            <div className="auth-card">

                {/* BRAND */}

                <div className="auth-brand">
                    <div className="auth-brand-icon">★</div>

                    <div className="auth-logo">
                        SWEETS <span>OF STARS</span>
                    </div>

                    <p className="auth-tagline">
                        Taste To Be A Star.
                    </p>
                </div>

                {/* HEADING */}

                <div className="auth-heading">
                    <span className="auth-welcome">
                        JOIN OUR COMMUNITY
                    </span>

                    <h1>Create Account</h1>

                    <p>
                        Create your account and discover something sweet.
                    </p>
                </div>

                {/* REGISTRATION FORM */}

                <form
                    onSubmit={handleRegister}
                    className="auth-form"
                >

                    {/* FULL NAME */}

                    <div className="auth-field">
                        <label htmlFor="fullName">
                            Full Name
                        </label>

                        <div className="auth-input-wrapper">
                            <span className="auth-input-icon">
                                ♙
                            </span>

                            <input
                                id="fullName"
                                type="text"
                                placeholder="Enter your full name"
                                value={fullName}
                                onChange={(e) =>
                                    setFullName(e.target.value)
                                }
                                maxLength={100}
                                autoComplete="name"
                                required
                                disabled={loading}
                            />
                        </div>
                    </div>

                    {/* EMAIL */}

                    <div className="auth-field">
                        <label htmlFor="registerEmail">
                            Email Address
                        </label>

                        <div className="auth-input-wrapper">
                            <span className="auth-input-icon">
                                ✉
                            </span>

                            <input
                                id="registerEmail"
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                                maxLength={150}
                                autoComplete="email"
                                required
                                disabled={loading}
                            />
                        </div>
                    </div>

                    {/* PASSWORD */}

                    <div className="auth-field">
                        <label htmlFor="registerPassword">
                            Password
                        </label>

                        <div className="auth-input-wrapper">
                            <span className="auth-input-icon">
                                ●
                            </span>

                            <input
                                id="registerPassword"
                                type={
                                    showPassword ? "text" : "password"
                                }
                                placeholder="At least 8 characters"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                minLength={8}
                                autoComplete="new-password"
                                required
                                disabled={loading}
                            />

                            <button
                                type="button"
                                className="auth-password-toggle"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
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

                        <span className="auth-helper-text">
                            Use at least 8 characters.
                        </span>
                    </div>

                    {/* CONFIRM PASSWORD */}

                    <div className="auth-field">
                        <label htmlFor="confirmPassword">
                            Confirm Password
                        </label>

                        <div className="auth-input-wrapper">
                            <span className="auth-input-icon">
                                ●
                            </span>

                            <input
                                id="confirmPassword"
                                type={
                                    showConfirmPassword
                                        ? "text"
                                        : "password"
                                }
                                placeholder="Enter your password again"
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                autoComplete="new-password"
                                required
                                disabled={loading}
                            />

                            <button
                                type="button"
                                className="auth-password-toggle"
                                onClick={() =>
                                    setShowConfirmPassword(
                                        !showConfirmPassword
                                    )
                                }
                                aria-label={
                                    showConfirmPassword
                                        ? "Hide confirmation password"
                                        : "Show confirmation password"
                                }
                                disabled={loading}
                            >
                                {showConfirmPassword ? "Hide" : "Show"}
                            </button>
                        </div>

                        {confirmPassword.length > 0 && (
                            <span
                                className={
                                    passwordsMatch
                                        ? "auth-password-match"
                                        : "auth-password-mismatch"
                                }
                            >
                                {passwordsMatch
                                    ? "✓ Passwords match"
                                    : "Passwords do not match"}
                            </span>
                        )}
                    </div>

                    {/* ERROR MESSAGE */}

                    {message && (
                        <div
                            className="auth-error"
                            role="alert"
                        >
                            <span>!</span>
                            {message}
                        </div>
                    )}

                    {/* SUBMIT */}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="auth-spinner"></span>
                                Creating account...
                            </>
                        ) : (
                            <>
                                Create Account
                                <span>→</span>
                            </>
                        )}
                    </button>

                </form>

                {/* DIVIDER */}

                <div className="auth-divider">
                    <span>OR</span>
                </div>

                {/* LOGIN LINK */}

                <p className="auth-switch">
                    Already have an account?
                    <Link to="/login">
                        Sign In
                    </Link>
                </p>

                {/* FOOTER */}

                <div className="auth-footer">
                    <span>★</span>
                    Made with sweetness at Sweets Of Stars
                </div>

            </div>
        </div>
    );
}

export default Register;

