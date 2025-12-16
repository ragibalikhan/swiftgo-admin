import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();

        // Fetch credentials from environment variables
        const correctEmail = process.env.REACT_APP_LOGIN_EMAIL;
        const correctPassword = process.env.REACT_APP_LOGIN_PASSWORD;

        if (email === correctEmail && password === correctPassword) {
            // On successful login, we'll set a flag in sessionStorage.
            // This is a simple way to track login state across page reloads.
            sessionStorage.setItem('isAuthenticated', 'true');
            setError('');
            // Navigate to the home page after successful login
            navigate('/');
        } else {
            // On failed login, show an error message.
            setError('Invalid email or password. Please try again.');
        }
    };

    return (
        <div className="login-container">
            <form onSubmit={handleLogin} className="login-form">
                <h2>Admin Login</h2>
                {error && <p className="error-message">{error}</p>}
                <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@swiftgo.com"
                        required
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="password">Password</label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        required
                    />
                </div>
                <button type="submit" className="login-button">Log In</button>
            </form>
        </div>
    );
};

export default LoginPage;