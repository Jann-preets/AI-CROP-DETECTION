import React, { useState } from 'react';

const Login = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Simulate network delay for realistic feel
        setTimeout(() => {
            if (username && password) {
                if (password.length < 4) {
                    setError("⚠️ Password must be at least 4 chars.");
                    setIsLoading(false);
                    return;
                }
                onLogin(username);
            } else {
                setError("⚠️ Please fill in all fields.");
                setIsLoading(false);
            }
        }, 800);
    };

    const styles = {
        container: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '80vh', // Centered properly
            padding: '20px',
        },
        card: {
            width: '100%',
            maxWidth: '420px',
            padding: '40px',
            borderRadius: '24px',
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
        },
        brandIcon: {
            fontSize: '4rem',
            marginBottom: '1rem',
            filter: 'drop-shadow(0 0 10px rgba(255, 255, 255, 0.3))',
            animation: 'float 3s ease-in-out infinite',
        },
        title: {
            color: '#fff',
            marginBottom: '10px',
            fontSize: '2rem',
            fontWeight: '700',
        },
        subtitle: {
            color: '#d1fae5',
            marginBottom: '30px',
            fontSize: '1rem',
        },
        inputGroup: {
            marginBottom: '20px',
            textAlign: 'left',
        },
        label: {
            display: 'block',
            color: '#a7f3d0',
            marginBottom: '8px',
            fontSize: '0.9rem',
            fontWeight: '600',
            marginLeft: '5px',
        },
        input: {
            width: '100%',
            padding: '14px 18px',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            background: 'rgba(0, 0, 0, 0.2)',
            color: '#fff',
            fontSize: '1rem',
            outline: 'none',
            transition: 'all 0.3s ease',
        },
        button: {
            width: '100%',
            padding: '14px',
            marginTop: '10px',
            borderRadius: '50px',
            border: 'none',
            background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
            color: '#fff',
            fontSize: '1.1rem',
            fontWeight: '700',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)',
            transition: 'all 0.3s ease',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '10px',
        },
        error: {
            background: 'rgba(239, 68, 68, 0.2)',
            color: '#fca5a5',
            padding: '10px',
            borderRadius: '8px',
            fontSize: '0.9rem',
            marginTop: '15px',
            border: '1px solid rgba(239, 68, 68, 0.3)',
        },
        loadingSpinner: {
            width: '20px',
            height: '20px',
            border: '3px solid rgba(255,255,255,0.3)',
            borderTop: '3px solid #fff',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
        }
    };

    return (
        <div style={styles.container} className="fade-in">
            <style>{`
            @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            .input-focus:focus { border-color: #10b981; background: rgba(0,0,0,0.3); }
        `}</style>

            <div style={styles.card}>
                <div style={styles.brandIcon}>🌿</div>
                <h2 style={styles.title}>Welcome Back</h2>
                <p style={styles.subtitle}>Sign in to your detailed crop analysis dashboard</p>

                <form onSubmit={handleSubmit}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Username</label>
                        <input
                            type="text"
                            style={styles.input}
                            className="input-focus"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="e.g. FarmerJohn"
                        />
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Password</label>
                        <input
                            type="password"
                            style={styles.input}
                            className="input-focus"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        style={{ ...styles.button, opacity: isLoading ? 0.7 : 1 }}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <>
                                <div style={styles.loadingSpinner}></div>
                                Accessing...
                            </>
                        ) : (
                            'Access System'
                        )}
                    </button>

                    {error && <div style={styles.error}>{error}</div>}
                </form>
            </div>
        </div>
    );
};

export default Login;
