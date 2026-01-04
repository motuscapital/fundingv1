'use client';

import { useState, useCallback } from 'react';

export default function Home() {
  const [stage, setStage] = useState('upload');
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [analysisProgress, setAnalysisProgress] = useState(0);

  // Color scheme: Light background + Electric Blue accents
  const colors = {
    bg: "linear-gradient(135deg, #F8FAFC 0%, #EEF2F7 50%, #E8EDF4 100%)",
    cardBg: "rgba(255, 255, 255, 0.9)",
    cardBgDark: "rgba(22, 33, 62, 0.95)",
    accent: "#00D9FF",
    accentAlt: "#0099FF",
    accentGradient: "linear-gradient(135deg, #00D9FF, #0099FF)",
    glow: "rgba(0, 217, 255, 0.15)",
    glow2: "rgba(0, 153, 255, 0.1)",
    border: "rgba(0, 217, 255, 0.4)",
    borderLight: "rgba(0, 217, 255, 0.25)",
    borderGray: "rgba(0, 0, 0, 0.08)",
    text: "#1A1A2E",
    textMuted: "#64748B",
    success: "#00C853",
    warning: "#FF9800",
    danger: "#F44336",
  };

  const analyzeCreditReport = async (file) => {
    const maxSize = 25 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('PDF is too large. Please upload a file under 25MB.');
      return;
    }

    setStage('analyzing');
    setAnalysisProgress(0);
    setError(null);
    
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + Math.random() * 12;
      });
    }, 400);

    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result;
          const base64Data = result.split(',')[1];
          if (!base64Data) {
            reject(new Error('Failed to encode PDF'));
            return;
          }
          resolve(base64Data);
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pdfBase64: base64 }),
      });

      const result = await response.json();
      clearInterval(progressInterval);

      if (!response.ok) throw new Error(result.error || 'Analysis failed');

      setAnalysisProgress(100);
      await new Promise(resolve => setTimeout(resolve, 500));
      setData(result);
      setStage('results');

    } catch (err) {
      clearInterval(progressInterval);
      setError(`Analysis failed: ${err.message}. Please try again.`);
      setStage('upload');
    }
  };

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    setError(null);
    const file = e.dataTransfer.files[0];
    if (file?.type === 'application/pdf') analyzeCreditReport(file);
    else setError('Please upload a PDF file');
  }, []);

  const handleFileInput = (e) => {
    setError(null);
    const file = e.target.files[0];
    if (file?.type === 'application/pdf') analyzeCreditReport(file);
    else setError('Please upload a PDF file');
  };

  const resetApp = () => {
    setStage('upload');
    setData(null);
    setError(null);
    setAnalysisProgress(0);
  };

  const getPhase = (creditLimit, utilization, ficoScore, collections, latePayments, negativeAccounts) => {
    if (ficoScore < 650 && (collections > 0 || latePayments > 0 || (negativeAccounts?.length > 0))) {
      return { phase: 0, title: "Repair", emoji: "🔧", color: colors.danger, gradient: `linear-gradient(135deg, ${colors.danger} 0%, #FF7961 100%)`, bg: "rgba(244,67,54,0.08)", border: "rgba(244,67,54,0.3)", headline: "Credit Repair Required", message: "Address negative items on your credit report before pursuing funding opportunities.", benefits: [{ icon: "📋", text: "Dispute inaccurate items" }, { icon: "💬", text: "Negotiate deletions" }, { icon: "⏰", text: "Set up payment plans" }, { icon: "📈", text: "Rebuild your credit" }] };
    }
    if (creditLimit < 30000) {
      return { phase: 1, title: "Build", emoji: "🔨", color: colors.warning, gradient: `linear-gradient(135deg, ${colors.warning} 0%, #FFB74D 100%)`, bg: "rgba(255,152,0,0.08)", border: "rgba(255,152,0,0.3)", headline: "You're in the Build Phase", message: "Follow our blueprint to unlock 0% funding opportunities.", benefits: [{ icon: "📉", text: "Lower rates" }, { icon: "🏠", text: "Better mortgages" }, { icon: "💰", text: "More borrowing power" }, { icon: "🚀", text: "0% business funding" }] };
    }
    if (utilization > 30) {
      return { phase: 2, title: "Optimize", emoji: "⚡", color: colors.accent, gradient: colors.accentGradient, bg: `${colors.accent}10`, border: colors.borderLight, headline: "Time to Optimize", message: "Reduce utilization and prepare for maximum approval.", benefits: [{ icon: "📊", text: "Under 30% utilization" }, { icon: "🏢", text: "Season your LLC" }, { icon: "📋", text: "Update docs" }, { icon: "🎯", text: "Position for approval" }] };
    }
    return { phase: 3, title: "Ready", emoji: "🚀", color: colors.success, gradient: `linear-gradient(135deg, ${colors.success} 0%, #69F0AE 100%)`, bg: "rgba(0,200,83,0.08)", border: "rgba(0,200,83,0.3)", headline: "You're Funding Ready", message: "Execute your strategy and secure 0% capital.", benefits: [{ icon: "✅", text: "Profile optimized" }, { icon: "📞", text: "Book consultation" }, { icon: "📑", text: "Final docs" }, { icon: "💎", text: "Get funded" }] };
  };

  const getFundingTier = (limit) => {
    if (limit < 25000) return "$0 – $50K";
    if (limit < 50000) return "$50K – $100K";
    if (limit < 75000) return "$100K – $150K";
    return "$150K+";
  };

  const getScoreTier = (score) => {
    if (score >= 800) return { tier: "Exceptional", emoji: "👑", color: "#9B59B6" };
    if (score >= 740) return { tier: "Excellent", emoji: "🔥", color: colors.success };
    if (score >= 670) return { tier: "Good", emoji: "✨", color: colors.accent };
    if (score >= 580) return { tier: "Fair", emoji: "📈", color: colors.warning };
    return { tier: "Building", emoji: "🌱", color: colors.danger };
  };

  const formatCurrency = (num) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(num);

  const Logo = ({ size = 40, dark = true }) => (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <path d="M15 85V15L32 15L50 50L68 15L85 15V85H68V42L50 78L32 42V85H15Z" fill={dark ? "#1A1A2E" : "white"}/>
      <path d="M22 10L34 2" stroke={colors.accent} strokeWidth="4" strokeLinecap="round"/>
      <path d="M58 90L70 98" stroke={colors.accent} strokeWidth="4" strokeLinecap="round"/>
    </svg>
  );

  const FloatingParticles = () => (
    <>
      {[...Array(6)].map((_, i) => (
        <div key={i} style={{ position: 'absolute', width: `${4 + i * 2}px`, height: `${4 + i * 2}px`, background: colors.accent, borderRadius: '50%', opacity: 0.4 - i * 0.05, top: `${15 + i * 15}%`, left: `${10 + i * 12}%`, filter: 'blur(1px)', animation: `float${i} ${3 + i}s ease-in-out infinite` }} />
      ))}
      {[...Array(6)].map((_, i) => (
        <div key={`r${i}`} style={{ position: 'absolute', width: `${3 + i * 2}px`, height: `${3 + i * 2}px`, background: colors.accentAlt, borderRadius: '50%', opacity: 0.35 - i * 0.04, top: `${20 + i * 12}%`, right: `${8 + i * 10}%`, filter: 'blur(1px)', animation: `float${i} ${4 + i}s ease-in-out infinite reverse` }} />
      ))}
    </>
  );

  const AnimatedRings = () => (
    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }}>
      {[...Array(3)].map((_, i) => (
        <div key={i} style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: `${300 + i * 150}px`, height: `${300 + i * 150}px`, border: `1px solid ${colors.accent}`, borderRadius: '50%', opacity: 0.12 - i * 0.03 }} />
      ))}
    </div>
  );

  const CornerAccents = () => (
    <>
      <div style={{ position: 'absolute', top: '80px', left: '24px', pointerEvents: 'none' }}>
        <div style={{ width: '80px', height: '2px', background: `linear-gradient(90deg, ${colors.accent}80, transparent)` }} />
        <div style={{ width: '2px', height: '80px', background: `linear-gradient(180deg, ${colors.accent}80, transparent)` }} />
      </div>
      <div style={{ position: 'absolute', top: '80px', right: '24px', pointerEvents: 'none' }}>
        <div style={{ width: '80px', height: '2px', background: `linear-gradient(270deg, ${colors.accent}80, transparent)`, marginLeft: 'auto' }} />
        <div style={{ width: '2px', height: '80px', background: `linear-gradient(180deg, ${colors.accent}80, transparent)`, marginLeft: 'auto' }} />
      </div>
      <div style={{ position: 'absolute', bottom: '24px', left: '24px', pointerEvents: 'none' }}>
        <div style={{ width: '2px', height: '80px', background: `linear-gradient(0deg, ${colors.accent}80, transparent)` }} />
        <div style={{ width: '80px', height: '2px', background: `linear-gradient(90deg, ${colors.accent}80, transparent)` }} />
      </div>
      <div style={{ position: 'absolute', bottom: '24px', right: '24px', pointerEvents: 'none', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
        <div style={{ width: '2px', height: '80px', background: `linear-gradient(0deg, ${colors.accent}80, transparent)` }} />
        <div style={{ width: '80px', height: '2px', background: `linear-gradient(270deg, ${colors.accent}80, transparent)` }} />
      </div>
    </>
  );

  const HexPattern = () => (
    <div style={{ position: 'absolute', top: '20%', right: '5%', opacity: 0.1, pointerEvents: 'none' }}>
      <svg width="200" height="200" viewBox="0 0 100 100">
        <polygon points="50,5 90,25 90,65 50,85 10,65 10,25" fill="none" stroke={colors.accent} strokeWidth="0.5"/>
        <polygon points="50,15 80,30 80,60 50,75 20,60 20,30" fill="none" stroke={colors.accent} strokeWidth="0.5"/>
        <polygon points="50,25 70,35 70,55 50,65 30,55 30,35" fill="none" stroke={colors.accent} strokeWidth="0.5"/>
      </svg>
    </div>
  );

  const CircuitLines = () => (
    <div style={{ position: 'absolute', bottom: '15%', left: '3%', opacity: 0.12, pointerEvents: 'none' }}>
      <svg width="150" height="150" viewBox="0 0 100 100">
        <path d="M10,50 L30,50 L35,40 L50,40 L55,50 L70,50" fill="none" stroke={colors.accent} strokeWidth="1"/>
        <path d="M10,60 L25,60 L30,70 L45,70 L50,60 L65,60" fill="none" stroke={colors.accent} strokeWidth="1"/>
        <circle cx="70" cy="50" r="3" fill={colors.accent}/>
        <circle cx="65" cy="60" r="3" fill={colors.accent}/>
        <circle cx="10" cy="50" r="2" fill={colors.accent}/>
        <circle cx="10" cy="60" r="2" fill={colors.accent}/>
      </svg>
    </div>
  );

  const styles = {
    page: { minHeight: '100vh', background: colors.bg, fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', position: 'relative', overflow: 'auto' },
    grid: { position: 'absolute', inset: 0, backgroundImage: `linear-gradient(${colors.accent}08 1px, transparent 1px), linear-gradient(90deg, ${colors.accent}08 1px, transparent 1px)`, backgroundSize: '50px 50px', pointerEvents: 'none' },
    glow1: { position: 'absolute', top: '-150px', right: '-100px', width: '500px', height: '500px', background: `radial-gradient(circle, ${colors.glow} 0%, transparent 50%)`, pointerEvents: 'none', filter: 'blur(60px)' },
    glow2: { position: 'absolute', bottom: '-150px', left: '-100px', width: '450px', height: '450px', background: `radial-gradient(circle, ${colors.glow2} 0%, transparent 50%)`, pointerEvents: 'none', filter: 'blur(60px)' },
    glow3: { position: 'absolute', top: '30%', left: '50%', transform: 'translateX(-50%)', width: '600px', height: '400px', background: `radial-gradient(ellipse, ${colors.accent}10 0%, transparent 50%)`, pointerEvents: 'none', filter: 'blur(80px)' },
    nav: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 32px', position: 'relative', zIndex: 10, borderBottom: `1px solid ${colors.borderGray}` },
    card: { background: colors.cardBg, backdropFilter: 'blur(20px)', border: `1px solid ${colors.borderGray}`, borderRadius: '16px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' },
    cardDark: { background: colors.cardBgDark, backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }
  };

  // UPLOAD SCREEN
  if (stage === 'upload') {
    return (
      <div style={styles.page}>
        <div style={styles.grid} />
        <div style={styles.glow1} />
        <div style={styles.glow2} />
        <div style={styles.glow3} />
        <FloatingParticles />
        <AnimatedRings />
        <CornerAccents />
        <HexPattern />
        <CircuitLines />
        
        <nav style={styles.nav}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Logo size={36} dark={true} />
            <span style={{ color: colors.text, fontSize: '16px', fontWeight: '700' }}>Motus Investment Group</span>
          </div>
          <a href="https://www.motusinvestmentgroup.com" target="_blank" rel="noopener noreferrer" style={{ color: colors.textMuted, fontSize: '13px', textDecoration: 'none' }}>motusinvestmentgroup.com</a>
        </nav>

        <div style={{ position: 'relative', zIndex: 10, maxWidth: '620px', margin: '0 auto', padding: '60px 24px 80px', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: `${colors.accent}15`, border: `1px solid ${colors.borderLight}`, borderRadius: '100px', padding: '10px 20px', marginBottom: '32px' }}>
            <div style={{ width: '8px', height: '8px', background: colors.accent, borderRadius: '50%', boxShadow: `0 0 12px ${colors.accent}` }} />
            <span style={{ color: colors.accentAlt, fontSize: '14px', fontWeight: '600' }}>Data-Driven Analysis</span>
          </div>

          <h1 style={{ fontSize: '42px', fontWeight: '800', margin: '0 0 24px', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
            <span style={{ color: colors.text }}>Motus </span>
            <span style={{ background: colors.accentGradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Funding Qualifier</span>
          </h1>
          
          <p style={{ fontSize: '18px', color: colors.textMuted, margin: '0 0 48px', lineHeight: 1.6, fontWeight: '500' }}>
            Upload your credit report and discover your<br />funding potential in seconds.
          </p>

          <div
            onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
            onClick={() => document.getElementById('fileInput').click()}
            style={{
              ...styles.card,
              padding: '48px 40px', 
              cursor: 'pointer', 
              marginBottom: '24px', 
              transition: 'all 0.3s',
              border: dragActive ? `2px solid ${colors.accent}` : `1px solid ${colors.borderLight}`,
              position: 'relative',
              overflow: 'hidden',
              background: dragActive ? `${colors.accent}08` : colors.cardBg,
            }}
          >
            <input type="file" id="fileInput" accept=".pdf" onChange={handleFileInput} style={{ display: 'none' }} />
            <div style={{ position: 'absolute', top: 0, left: '-100%', width: '100%', height: '100%', background: 'linear-gradient(90deg, transparent, rgba(0,217,255,0.08), transparent)', animation: 'shimmer 3s infinite' }} />
            
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ width: '80px', height: '80px', background: `linear-gradient(135deg, ${colors.accent}20, ${colors.accentAlt}20)`, borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', border: `1px solid ${colors.borderLight}` }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={colors.accent} strokeWidth="2.5" strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              </div>
              <h2 style={{ fontSize: '22px', fontWeight: '700', color: colors.text, margin: '0 0 12px' }}>Upload Credit Report</h2>
              <p style={{ fontSize: '14px', color: colors.textMuted, margin: '0 0 28px', fontWeight: '500', lineHeight: 1.6 }}>
                Upload an Experian (preferably) PDF to see<br />your credit's funding potential
              </p>
              <button style={{ background: colors.accentGradient, color: '#fff', border: 'none', borderRadius: '12px', padding: '14px 36px', fontSize: '16px', fontWeight: '700', cursor: 'pointer', boxShadow: `0 4px 24px ${colors.accent}40` }}>Select PDF</button>
            </div>
          </div>

          {error && <div style={{ background: `${colors.danger}15`, border: `1px solid ${colors.danger}40`, borderRadius: '12px', padding: '14px 20px', color: colors.danger, fontSize: '14px', marginBottom: '20px', fontWeight: '500' }}>{error}</div>}

          <p style={{ fontSize: '14px', color: colors.textMuted, marginBottom: '32px', fontWeight: '500' }}>Also supports TransUnion & Equifax reports</p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '32px', flexWrap: 'wrap' }}>
            {[{ icon: '🔒', text: 'Encrypted' }, { icon: '🛡️', text: 'No Data Stored' }, { icon: '⚡', text: 'Instant Results' }].map((t, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '16px' }}>{t.icon}</span>
                <span style={{ fontSize: '14px', color: colors.textMuted, fontWeight: '600' }}>{t.text}</span>
              </div>
            ))}
          </div>
        </div>
        
        <style jsx>{`
          @keyframes shimmer { 0% { left: -100%; } 100% { left: 200%; } }
          @keyframes float0 { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-15px); } }
          @keyframes float1 { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-20px); } }
          @keyframes float2 { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-12px); } }
          @keyframes float3 { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-18px); } }
          @keyframes float4 { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
          @keyframes float5 { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-16px); } }
        `}</style>
      </div>
    );
  }

  // ANALYZING SCREEN
  if (stage === 'analyzing') {
    return (
      <div style={{ ...styles.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={styles.grid} />
        <div style={styles.glow1} />
        <CornerAccents />
        <div style={{ textAlign: 'center', position: 'relative', zIndex: 10 }}>
          <div style={{ width: '100px', height: '100px', background: `linear-gradient(135deg, ${colors.accent}20, ${colors.accentAlt}20)`, borderRadius: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px', animation: 'breathe 2s ease-in-out infinite', border: `1px solid ${colors.borderLight}` }}>
            <Logo size={50} dark={true} />
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: '700', color: colors.text, margin: '0 0 8px' }}>Analyzing Report</h2>
          <p style={{ fontSize: '15px', color: colors.textMuted, margin: '0 0 36px', fontWeight: '500' }}>Extracting credit data...</p>
          <div style={{ width: '280px', background: 'rgba(0,0,0,0.08)', borderRadius: '6px', padding: '3px', margin: '0 auto 12px' }}>
            <div style={{ background: colors.accentGradient, height: '6px', width: `${analysisProgress}%`, borderRadius: '4px', transition: 'width 0.3s', boxShadow: `0 0 20px ${colors.accent}` }} />
          </div>
          <p style={{ fontSize: '13px', color: colors.textMuted, fontWeight: '500' }}>{Math.round(analysisProgress)}%</p>
        </div>
        <style jsx>{`@keyframes breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }`}</style>
      </div>
    );
  }

  // RESULTS SCREEN
  if (stage === 'results' && data) {
    const phase = getPhase(data.totalCreditLimit, data.creditUtilization, data.ficoScore, data.collections, data.latePayments, data.negativeAccounts);
    const scoreTier = getScoreTier(data.ficoScore);
    const tier1Banks = data.tier1Banks || [];

    return (
      <div style={styles.page}>
        <div style={styles.grid} />
        <div style={styles.glow1} />
        <div style={styles.glow2} />
        <CornerAccents />
        
        <nav style={styles.nav}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Logo size={32} dark={true} />
            <div style={{ lineHeight: 1.2 }}>
              <span style={{ color: colors.text, fontSize: '15px', fontWeight: '700', display: 'block' }}>Motus Investment Group</span>
              <span style={{ color: colors.accent, fontSize: '11px', fontWeight: '600' }}>Funding Qualifier</span>
            </div>
          </div>
          <button onClick={resetApp} style={{ background: colors.accentGradient, border: 'none', borderRadius: '10px', padding: '10px 20px', color: '#fff', fontSize: '14px', fontWeight: '600', cursor: 'pointer', boxShadow: `0 2px 12px ${colors.accent}30` }}>New Analysis</button>
        </nav>

        <div style={{ position: 'relative', zIndex: 10, maxWidth: '700px', margin: '0 auto', padding: '32px 24px 60px' }}>
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <p style={{ fontSize: '32px', fontWeight: '700', color: colors.text, margin: '0 0 6px' }}>Hi, {data.name?.split(' ')[0] || 'there'} 👋</p>
            <p style={{ fontSize: '16px', color: colors.textMuted, fontWeight: '500' }}>Here's your funding qualification report</p>
          </div>

          <div style={{ ...styles.cardDark, padding: '36px', marginBottom: '16px', textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '100px', padding: '8px 18px', marginBottom: '20px' }}>
              <span style={{ fontSize: '18px' }}>{phase.emoji}</span>
              <span style={{ color: phase.color, fontSize: '14px', fontWeight: '700' }}>Phase {phase.phase}: {phase.title}</span>
            </div>
            <h2 style={{ fontSize: '32px', fontWeight: '800', background: phase.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: '0 0 12px' }}>{phase.headline}</h2>
            <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.7)', margin: '0 0 28px', maxWidth: '480px', marginLeft: 'auto', marginRight: 'auto', fontWeight: '500', lineHeight: 1.5 }}>{phase.message}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
              {phase.benefits.map((b, i) => (
                <div key={i} style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <span style={{ fontSize: '22px' }}>{b.icon}</span>
                  <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)', fontWeight: '600' }}>{b.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
            <div style={{ ...styles.card, padding: '28px', textAlign: 'center' }}>
              <p style={{ fontSize: '12px', color: colors.textMuted, margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: '700' }}>FICO Score</p>
              <p style={{ fontSize: '52px', fontWeight: '800', color: colors.text, margin: '0 0 12px', lineHeight: 1 }}>{data.ficoScore}</p>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: `${scoreTier.color}20`, color: scoreTier.color, padding: '8px 14px', borderRadius: '100px', fontSize: '13px', fontWeight: '700' }}>{scoreTier.emoji} {scoreTier.tier}</span>
            </div>
            <div style={{ ...styles.card, padding: '28px', textAlign: 'center' }}>
              <p style={{ fontSize: '12px', color: colors.textMuted, margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: '700' }}>Credit Limit</p>
              <p style={{ fontSize: '40px', fontWeight: '800', color: colors.text, margin: '0 0 12px', lineHeight: 1 }}>{formatCurrency(data.totalCreditLimit)}</p>
              <span style={{ fontSize: '13px', color: colors.textMuted, fontWeight: '600' }}>Primary Only</span>
            </div>
          </div>

          <div style={{ background: `linear-gradient(135deg, ${colors.accent}12, ${colors.accentAlt}12)`, border: `1px solid ${colors.borderLight}`, borderRadius: '16px', padding: '32px', marginBottom: '16px', textAlign: 'center' }}>
            <p style={{ fontSize: '12px', color: colors.textMuted, margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: '700' }}>💰 Estimated Funding Potential</p>
            <p style={{ fontSize: '48px', fontWeight: '800', background: colors.accentGradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: '0 0 6px' }}>{getFundingTier(data.totalCreditLimit)}</p>
            <p style={{ fontSize: '14px', color: colors.textMuted, fontWeight: '600' }}>in 0% interest business credit</p>
          </div>

          <div style={{ background: tier1Banks.length ? `${colors.success}10` : `${colors.warning}10`, border: `1px solid ${tier1Banks.length ? `${colors.success}40` : `${colors.warning}40`}`, borderRadius: '16px', padding: '24px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '20px' }}>🏦</span>
                <span style={{ fontSize: '16px', fontWeight: '700', color: colors.text }}>Tier 1 Bank Relationships</span>
              </div>
              <span style={{ background: tier1Banks.length ? colors.success : colors.warning, color: '#fff', padding: '6px 14px', borderRadius: '100px', fontSize: '12px', fontWeight: '800' }}>{tier1Banks.length ? 'STRONG' : 'THIN'}</span>
            </div>
            {tier1Banks.length ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {tier1Banks.map((b, i) => <span key={i} style={{ background: 'rgba(0,0,0,0.06)', color: colors.text, padding: '8px 14px', borderRadius: '100px', fontSize: '13px', fontWeight: '600' }}>{b}</span>)}
              </div>
            ) : (
              <>
                <p style={{ fontSize: '14px', color: colors.textMuted, margin: '0 0 14px', lineHeight: 1.6, fontWeight: '500' }}>No primary Tier 1 relationships detected. Establishing accounts with major banks is essential for funding.</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {['Chase', 'Amex', 'Bank of America', 'Citi', 'Capital One', 'Wells Fargo'].map((b, i) => <span key={i} style={{ background: 'rgba(0,0,0,0.06)', color: colors.text, padding: '8px 14px', borderRadius: '100px', fontSize: '13px', fontWeight: '600' }}>{b}</span>)}
                </div>
              </>
            )}
          </div>

          {data.profileFlags?.length > 0 && (
            <div style={{ background: `${colors.danger}08`, border: `1px solid ${colors.danger}30`, borderRadius: '16px', padding: '24px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <span style={{ fontSize: '16px', fontWeight: '700', color: colors.text }}>🚨 Profile Flags</span>
                <span style={{ background: colors.danger, color: '#fff', padding: '6px 14px', borderRadius: '100px', fontSize: '12px', fontWeight: '800' }}>ATTENTION</span>
              </div>
              {data.profileFlags.map((f, i) => (
                <div key={i} style={{ background: 'rgba(255,255,255,0.7)', borderRadius: '12px', padding: '16px', marginBottom: i < data.profileFlags.length - 1 ? '10px' : 0, borderLeft: `4px solid ${colors.warning}` }}>
                  <p style={{ fontSize: '14px', fontWeight: '700', color: colors.text, margin: '0 0 6px' }}>⚠️ {f.flag}</p>
                  <p style={{ fontSize: '13px', color: colors.textMuted, margin: 0, lineHeight: 1.5, fontWeight: '500' }}>{f.detail}</p>
                </div>
              ))}
            </div>
          )}

          {data.negativeAccounts?.length > 0 && (
            <div style={{ ...styles.cardDark, padding: '24px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <span style={{ fontSize: '16px', fontWeight: '700', color: '#fff' }}>🔧 Credit Repair Needed</span>
                <span style={{ background: colors.danger, color: '#fff', padding: '6px 14px', borderRadius: '100px', fontSize: '12px', fontWeight: '800' }}>{data.negativeAccounts.length} ITEMS</span>
              </div>
              {data.negativeAccounts.map((a, i) => (
                <div key={i} style={{ background: 'rgba(244,67,54,0.15)', borderRadius: '12px', padding: '16px', marginBottom: i < data.negativeAccounts.length - 1 ? '10px' : 0, borderLeft: `4px solid ${colors.danger}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '14px', fontWeight: '700', color: '#fff' }}>{a.creditor}</span>
                    <span style={{ background: a.type === 'collection' ? colors.danger : colors.warning, color: '#fff', padding: '4px 10px', borderRadius: '100px', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase' }}>{a.type}</span>
                  </div>
                  {a.balance && <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', margin: '0 0 6px', fontWeight: '600' }}>Balance: <strong style={{ color: '#FF8A80' }}>${a.balance.toLocaleString()}</strong></p>}
                  {a.recommendation && <p style={{ fontSize: '12px', color: colors.success, margin: 0, fontWeight: '600' }}>💡 {a.recommendation}</p>}
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '16px' }}>
            {[
              { label: 'Utilization', value: `${data.creditUtilization}%`, good: data.creditUtilization <= 30 },
              { label: 'Late', value: data.latePayments, good: data.latePayments === 0 },
              { label: 'Inquiries', value: data.inquiries, good: data.inquiries <= 2 },
              { label: 'Collections', value: data.collections, good: data.collections === 0 },
            ].map((s, i) => (
              <div key={i} style={{ ...styles.card, padding: '18px 12px', textAlign: 'center' }}>
                <p style={{ fontSize: '24px', fontWeight: '800', color: s.good ? colors.success : colors.warning, margin: '0 0 4px' }}>{s.value}</p>
                <p style={{ fontSize: '10px', color: colors.textMuted, margin: 0, textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.08em' }}>{s.label}</p>
              </div>
            ))}
          </div>

          <div style={{ background: colors.accentGradient, borderRadius: '16px', padding: '32px', textAlign: 'center', marginBottom: '28px', boxShadow: `0 8px 32px ${colors.accent}30` }}>
            <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#fff', margin: '0 0 8px' }}>Ready to Get Funded?</h3>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.85)', margin: '0 0 20px', fontWeight: '500' }}>Join our live workshop and learn the exact funding blueprint</p>
            <a href="https://www.motusinvestmentgroup.com" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', background: '#fff', color: colors.accentAlt, textDecoration: 'none', borderRadius: '12px', padding: '14px 32px', fontSize: '16px', fontWeight: '700' }}>Secure Your Spot</a>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
            <Logo size={22} dark={true} />
            <span style={{ fontSize: '12px', color: colors.textMuted, fontWeight: '600' }}>Motus Funding Qualifier v1.0</span>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
