import React, { useState, useEffect } from 'react';

const Dashboard = () => {
    const [history, setHistory] = useState([]);
    const [stats, setStats] = useState({ total: 0, healthy: 0, diseased: 0, severe: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const res = await fetch('http://localhost:5000/history');
            const data = await res.json();
            setHistory(data);
            calculateStats(data);
        } catch (err) {
            console.error("Failed to fetch history", err);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (data) => {
        const total = data.length;
        const healthy = data.filter(item => item.disease === 'Healthy').length;
        const diseased = total - healthy;
        const severe = data.filter(item => item.severity === 'Severe').length;

        setStats({ total, healthy, diseased, severe });
    };

    const styles = {
        container: {
            padding: '2rem',
            maxWidth: '1200px',
            margin: '0 auto',
            color: '#fff',
        },
        header: {
            marginBottom: '2rem',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            paddingBottom: '1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        title: {
            fontSize: '2rem',
            fontWeight: 'bold',
            background: 'linear-gradient(to right, #fff, #a7f3d0)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0,
        },
        statsGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.5rem',
            marginBottom: '3rem',
        },
        statCard: {
            background: 'rgba(255,255,255,0.05)',
            backdropFilter: 'blur(10px)',
            padding: '1.5rem',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transition: 'transform 0.2s',
        },
        statValue: {
            fontSize: '2.5rem',
            fontWeight: 'bold',
            marginTop: '0.5rem',
        },
        statLabel: {
            color: '#94a3b8',
            fontSize: '0.9rem',
            textTransform: 'uppercase',
            letterSpacing: '1px',
        },
        sectionTitle: {
            fontSize: '1.5rem',
            marginBottom: '1.5rem',
            color: '#e2e8f0',
        },
        historyList: {
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
        },
        historyItem: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'rgba(0,0,0,0.2)',
            padding: '1.2rem',
            borderRadius: '12px',
            borderLeft: '4px solid #34d399', // Default green
            transition: 'background 0.2s',
        },
        dateBadge: {
            background: 'rgba(255,255,255,0.1)',
            padding: '4px 10px',
            borderRadius: '12px',
            fontSize: '0.8rem',
            color: '#cbd5e1',
            marginBottom: '5px',
            display: 'inline-block',
        },
        statusBadge: {
            padding: '5px 12px',
            borderRadius: '20px',
            fontSize: '0.85rem',
            fontWeight: 'bold',
        }
    };

    if (loading) return <div style={{ textAlign: 'center', marginTop: '5rem', color: '#fff' }}>Loading Dashboard...</div>;

    return (
        <div style={styles.container} className="fade-in">
            <style>{`
                .stat-card:hover { transform: translateY(-5px); }
                .history-row:hover { background: rgba(255,255,255,0.05); }
            `}</style>

            <div style={styles.header}>
                <h1 style={styles.title}>Farmer Analytics Dashboard</h1>
                <button onClick={fetchHistory} style={{
                    background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: '#fff',
                    padding: '8px 16px', borderRadius: '8px', cursor: 'pointer'
                }}>Refresh Data</button>
            </div>

            {/* Stats Overview */}
            <div style={styles.statsGrid}>
                <div style={styles.statCard} className="stat-card">
                    <span style={styles.statLabel}>Total Scans</span>
                    <span style={{ ...styles.statValue, color: '#60a5fa' }}>{stats.total}</span>
                </div>
                <div style={styles.statCard} className="stat-card">
                    <span style={styles.statLabel}>Healthy Crops</span>
                    <span style={{ ...styles.statValue, color: '#34d399' }}>{stats.healthy}</span>
                </div>
                <div style={styles.statCard} className="stat-card">
                    <span style={styles.statLabel}>Diseased</span>
                    <span style={{ ...styles.statValue, color: '#f87171' }}>{stats.diseased}</span>
                </div>
                <div style={styles.statCard} className="stat-card">
                    <span style={styles.statLabel}>Critical Cases</span>
                    <span style={{ ...styles.statValue, color: '#f59e0b' }}>{stats.severe}</span>
                </div>
            </div>

            {/* Recent History */}
            <div>
                <h2 style={styles.sectionTitle}>Recent Scan History (Last 5)</h2>
                {history.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', color: '#94a3b8' }}>
                        No scans recorded yet. Start analyzing crops!
                    </div>
                ) : (
                    <div style={styles.historyList}>
                        {history.slice(0, 5).map((item) => (
                            <div
                                key={item.id}
                                style={{
                                    ...styles.historyItem,
                                    borderLeftColor: item.severity === 'Severe' ? '#ef4444' :
                                        item.disease === 'Healthy' ? '#34d399' : '#f59e0b'
                                }}
                                className="history-row"
                            >
                                <div>
                                    <div style={styles.dateBadge}>{item.timestamp}</div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{item.disease}</div>
                                    <div style={{ fontSize: '0.9rem', color: '#94a3b8' }}>Confidence: {item.confidence}</div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <span style={{
                                        ...styles.statusBadge,
                                        background: item.severity === 'Severe' ? 'rgba(239, 68, 68, 0.2)' :
                                            item.severity === 'Moderate' ? 'rgba(245, 158, 11, 0.2)' :
                                                'rgba(16, 185, 129, 0.2)',
                                        color: item.severity === 'Severe' ? '#fca5a5' :
                                            item.severity === 'Moderate' ? '#fcd34d' :
                                                '#34d399'
                                    }}>
                                        {item.severity}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
