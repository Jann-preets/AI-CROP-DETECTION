import React, { useState } from 'react';

const DiseaseDetection = () => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [result, setResult] = useState(null);
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [city, setCity] = useState('Chennai'); // Default city for demo

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
            setResult(null);
            setWeather(null);
            setError(null);
        }
    };

    const handleUpload = async () => {
        if (!file) {
            setError("Please select an image first.");
            return;
        }

        setLoading(true);
        setError(null);
        setResult(null);
        setWeather(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            // Parallel requests: Prediction & Weather
            const [predictRes, weatherRes] = await Promise.all([
                fetch('http://localhost:5000/predict', { method: 'POST', body: formData }),
                fetch(`http://localhost:5000/weather-risk?city=${city}`)
            ]);

            if (!predictRes.ok) throw new Error(`Prediction failed: ${predictRes.status}`);

            const predictData = await predictRes.json();
            const weatherData = await weatherRes.json();

            console.log("Prediction Result:", predictData);
            console.log("Weather Result:", weatherData);

            // Initial artificial delay for scanning animation
            setTimeout(() => {
                setResult(predictData);
                setWeather(weatherData);
                setLoading(false);
            }, 1500);

        } catch (err) {
            console.error(err);
            setError("Analysis failed. Please check backend connection.");
            setLoading(false);
        }
    };

    const styles = {
        pageContainer: {
            minHeight: 'calc(100vh - 80px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
        },
        card: {
            width: '100%',
            maxWidth: '1200px', // Wider tailored for 3-column layout if needed
            padding: '3rem',
            borderRadius: '24px',
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
        },
        headerContainer: {
            marginBottom: '2.5rem',
            textAlign: 'center',
        },
        header: {
            color: '#fff',
            margin: 0,
            fontSize: '2.5rem',
            fontWeight: '800',
            letterSpacing: '-1px',
            background: 'linear-gradient(to right, #ffffff, #d1fae5)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '0.5rem',
        },
        subHeader: {
            color: '#a7f3d0',
            fontSize: '1.1rem',
            fontWeight: '400',
        },
        contentGrid: {
            display: 'grid',
            gridTemplateColumns: result ? '1fr 1fr' : '1fr', // 2 columns when result
            gap: '3rem',
            width: '100%',
            alignItems: 'start',
            transition: 'all 0.5s ease',
        },
        uploadSection: {
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
        },
        dropZone: {
            width: '100%',
            border: '3px dashed rgba(255, 255, 255, 0.3)',
            borderRadius: '20px',
            padding: '0',
            backgroundColor: 'rgba(0,0,0,0.1)',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '350px',
            position: 'relative',
            overflow: 'hidden',
        },
        imagePreview: {
            width: '100%',
            height: '350px',
            objectFit: 'cover',
            borderRadius: '18px',
        },
        uploadPlaceholder: {
            padding: '3rem',
            textAlign: 'center',
        },
        uploadIcon: {
            fontSize: '4rem',
            marginBottom: '1rem',
            color: '#d1fae5',
            opacity: 0.8,
        },
        uploadText: {
            color: '#fff',
            fontSize: '1.2rem',
            fontWeight: '600',
            display: 'block',
        },
        uploadSubtext: {
            color: '#a7f3d0',
            fontSize: '0.9rem',
            marginTop: '0.5rem',
            display: 'block',
        },
        input: {
            display: 'none',
        },
        cityInput: {
            background: 'rgba(0,0,0,0.2)',
            border: '1px solid rgba(255,255,255,0.2)',
            padding: '12px 20px',
            borderRadius: '12px',
            color: '#fff',
            fontSize: '1rem',
            marginBottom: '1.5rem',
            width: '100%',
            maxWidth: '300px',
            textAlign: 'center',
            outline: 'none',
        },
        button: {
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            border: 'none',
            padding: '16px 40px',
            color: 'white',
            borderRadius: '50px',
            fontSize: '1.1rem',
            fontWeight: '700',
            cursor: 'pointer',
            marginTop: '1rem',
            transition: 'all 0.3s ease',
            boxShadow: '0 10px 15px -3px rgba(16, 185, 129, 0.4)',
            width: '100%',
            maxWidth: '350px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
        },
        resultColumn: {
            display: 'flex',
            flexDirection: 'column',
            gap: '2rem',
        },
        resultCard: {
            background: 'rgba(255, 255, 255, 0.05)',
            padding: '2.5rem',
            borderRadius: '20px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            position: 'relative',
            overflow: 'hidden',
        },
        weatherCard: {
            background: 'rgba(56, 189, 248, 0.1)', // Light blue tint
            padding: '2rem',
            borderRadius: '20px',
            border: '1px solid rgba(56, 189, 248, 0.2)',
            marginTop: '0',
            position: 'relative',
        },
        resultTitle: {
            color: '#fff',
            margin: '0 0 1.5rem 0',
            fontSize: '1.6rem',
            borderBottom: '2px solid rgba(255, 255, 255, 0.1)',
            paddingBottom: '0.8rem'
        },
        resultItem: {
            marginBottom: '1.2rem',
        },
        label: {
            display: 'block',
            color: '#94a3b8',
            fontSize: '0.85rem',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginBottom: '0.4rem',
            fontWeight: '600',
        },
        value: {
            color: 'white',
            fontSize: '1.4rem',
            fontWeight: '600',
        },
        confidenceBadge: {
            display: 'inline-block',
            padding: '5px 12px',
            borderRadius: '20px',
            fontSize: '0.9rem',
            fontWeight: '700',
            background: 'rgba(255,255,255,0.1)',
        },
        treatmentBox: {
            background: 'rgba(0, 0, 0, 0.2)',
            padding: '1.2rem',
            borderRadius: '12px',
            marginTop: '0.5rem',
            borderLeft: '4px solid #f59e0b',
            color: '#cbd5e1',
            lineHeight: '1.6',
        },
        scannerOverlay: {
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            zIndex: 20, borderRadius: '20px',
        },
        scanningText: {
            color: '#34d399', marginTop: '20px', fontSize: '1.2rem', fontWeight: 'bold',
            letterSpacing: '1px', animation: 'pulse 1.5s infinite',
        }
    };

    return (
        <div style={styles.pageContainer} className="fade-in">
            <style>
                {`
                @keyframes pulse { 0% { opacity: 0.6; } 50% { opacity: 1; } 100% { opacity: 0.6; } }
                .hover-scale:hover { transform: scale(1.02); }
                .hover-brightness:hover { filter: brightness(1.1); }
                .scanning-line {
                    position: absolute; left: 0; width: 100%; height: 4px; background: #34d399;
                    box-shadow: 0 0 10px #34d399; animation: scan 1.5s linear infinite;
                }
                @keyframes scan { 0% { top: 0%; opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { top: 100%; opacity: 0; } }
            `}
            </style>

            <div style={styles.card}>
                <div style={styles.headerContainer}>
                    <h2 style={styles.header}>AI-Powered Health Check</h2>
                    <p style={styles.subHeader}>Analysis & Risk Assessment Dashboard</p>
                </div>

                <div style={styles.contentGrid}>
                    {/* LEFT COLUMN: UPLOAD */}
                    <div style={styles.uploadSection}>
                        <div style={{ width: '100%', marginBottom: '1rem', textAlign: 'center' }}>
                            <label style={{ color: '#a7f3d0', fontSize: '0.9rem', marginBottom: '0.5rem', display: 'block' }}>Location for Risk Analysis</label>
                            <input
                                type="text"
                                style={styles.cityInput}
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                placeholder="Enter City (e.g. London)"
                            />
                        </div>

                        <input
                            type="file"
                            id="file-upload"
                            accept="image/*"
                            onChange={handleFileChange}
                            style={styles.input}
                            disabled={loading}
                        />
                        <label
                            htmlFor="file-upload"
                            style={styles.dropZone}
                            className="hover-scale"
                            onMouseEnter={(e) => !loading && (e.currentTarget.style.borderColor = '#10b981')}
                            onMouseLeave={(e) => !loading && (e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)')}
                        >
                            {preview ? (
                                <>
                                    <img src={preview} alt="Preview" style={styles.imagePreview} />
                                    {loading && (
                                        <div style={styles.scannerOverlay}>
                                            <div className="scanning-line"></div>
                                            <div style={styles.scanningText}>ANALYZING CROP...</div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div style={styles.uploadPlaceholder}>
                                    <div style={styles.uploadIcon}>☁️</div>
                                    <span style={styles.uploadText}>Click to Upload Image</span>
                                    <span style={styles.uploadSubtext}>Supports JPG, PNG</span>
                                </div>
                            )}
                        </label>

                        {file && !loading && (
                            <button
                                onClick={handleUpload}
                                style={styles.button}
                                className="hover-brightness"
                            >
                                🔍 Start Analysis
                            </button>
                        )}

                        {error && (
                            <div style={{
                                marginTop: '1.5rem',
                                background: 'rgba(239, 68, 68, 0.2)',
                                padding: '1rem',
                                borderRadius: '8px',
                                color: '#fca5a5',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                width: '100%',
                                textAlign: 'center'
                            }} className="fade-in">
                                ⚠️ {error}
                            </div>
                        )}
                    </div>

                    {/* RIGHT COLUMN: RESULTS (Only shows when result is available) */}
                    {(result || weather) && (
                        <div style={styles.resultColumn} className="fade-in">

                            {/* 1. DIAGNOSTIC RESULT */}
                            {/* 1. DIAGNOSTIC RESULT */}
                            {result && (
                                <div style={styles.resultCard}>
                                    <h3 style={{ ...styles.resultTitle, borderColor: '#10b981' }}>Diagnostics Report</h3>

                                    <div style={styles.resultItem}>
                                        <span style={styles.label}>Identified Condition</span>
                                        {/* Fallback to 'class' if 'disease' is missing from new API */}
                                        <div style={styles.value}>{result.disease || result.class || "Unknown Condition"}</div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '20px', marginBottom: '1.2rem' }}>
                                        <div>
                                            <span style={styles.label}>Confidence</span>
                                            <div style={{ ...styles.confidenceBadge, color: '#34d399', background: 'rgba(16, 185, 129, 0.2)' }}>
                                                {result.confidence}
                                            </div>
                                        </div>
                                        <div>
                                            <span style={styles.label}>Severity</span>
                                            <div style={{
                                                ...styles.confidenceBadge,
                                                background: (result.severity === 'Severe') ? 'rgba(239, 68, 68, 0.2)' :
                                                    (result.severity === 'Moderate') ? 'rgba(245, 158, 11, 0.2)' :
                                                        'rgba(16, 185, 129, 0.2)',
                                                color: (result.severity === 'Severe') ? '#fca5a5' :
                                                    (result.severity === 'Moderate') ? '#fcd34d' :
                                                        '#34d399'
                                            }}>
                                                {result.severity || "Unknown"}
                                            </div>
                                        </div>
                                    </div>

                                    {result.severity === 'Severe' && (
                                        <div style={{ padding: '10px', background: 'rgba(239,68,68,0.2)', borderRadius: '8px', color: '#fca5a5', fontSize: '0.9rem', marginBottom: '1rem', borderLeft: '3px solid #ef4444' }}>
                                            ⚠️ CRITICAL: Immediate attention required.
                                        </div>
                                    )}

                                    <div style={styles.resultItem}>
                                        <span style={styles.label}>Treatment Plan</span>

                                        {/* Graceful fallback if treatment data is missing */}
                                        {result.treatment ? (
                                            <>
                                                {/* Organic Treatment */}
                                                <div style={{ ...styles.treatmentBox, borderLeftColor: '#34d399' }}>
                                                    <span style={{ display: 'block', color: '#6ee7b7', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '5px' }}>ORGANIC REMEDY</span>
                                                    {result.treatment.organic || "No organic remedy data available."}
                                                </div>

                                                {/* Chemical Treatment */}
                                                <div style={{ ...styles.treatmentBox, marginTop: '10px', borderLeftColor: '#f472b6' }}>
                                                    <span style={{ display: 'block', color: '#f9a8d4', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '5px' }}>CHEMICAL SOLUTION</span>
                                                    {result.treatment.chemical || "No chemical solution data available."}
                                                </div>

                                                {/* Estimated Cost */}
                                                <div style={{ marginTop: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.1)', padding: '10px 15px', borderRadius: '8px' }}>
                                                    <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Est. Cost</span>
                                                    <span style={{ color: '#fbbf24', fontWeight: 'bold', fontSize: '1.1rem' }}>{result.treatment.estimated_cost || "N/A"}</span>
                                                </div>
                                            </>
                                        ) : (
                                            <div style={{ ...styles.treatmentBox, borderLeftColor: '#cbd5e1' }}>
                                                <span style={{ display: 'block', color: '#cbd5e1', fontSize: '0.9rem' }}>
                                                    No specific treatment plan available for this classification.
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* 2. WEATHER RISK ANALYSIS */}
                            {weather && (
                                <div style={styles.weatherCard}>
                                    <h3 style={{ ...styles.resultTitle, borderColor: '#38bdf8', color: '#e0f2fe' }}>Weather Risk Analysis</h3>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                                        <div>
                                            <span style={{ ...styles.label, color: '#bae6fd' }}>Humidity</span>
                                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#fff' }}>{weather.humidity}%</div>
                                        </div>
                                        <div>
                                            <span style={{ ...styles.label, color: '#bae6fd' }}>Temperature</span>
                                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#fff' }}>{weather.temperature}°C</div>
                                        </div>
                                        <div>
                                            <span style={{ ...styles.label, color: '#bae6fd' }}>Risk Level</span>
                                            <div style={{
                                                padding: '4px 12px', borderRadius: '12px', fontWeight: 'bold', fontSize: '0.9rem',
                                                background: weather.risk_level === 'High' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)',
                                                color: weather.risk_level === 'High' ? '#fca5a5' : '#6ee7b7'
                                            }}>
                                                {weather.risk_level}
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px', color: '#bae6fd', fontSize: '0.95rem' }}>
                                        Using data from <strong>{city}</strong>: {weather.message}
                                    </div>
                                </div>
                            )}

                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DiseaseDetection;
