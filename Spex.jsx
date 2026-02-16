import React, { useState, useEffect, useRef, useCallback } from 'react'

/* ═══════════════════════════════════════════════
   SPEX v3 — Human Glasses for AI
   ERI Decision Support Tool
   Built by BcJ + Claude
   
   Non-Negotiable Rules:
   1. No recommendations
   2. Exit available at every state
   3. Mode label is read-only
   4. No rumination loops
   5. Not a medical product
   ═══════════════════════════════════════════════ */

// ── Styles ──────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600&family=DM+Sans:wght@300;400;500;600;700&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  :root {
    --bg: #0a0a0a;
    --surface: #141414;
    --surface-2: #1c1c1c;
    --border: #2a2a2a;
    --border-active: #3a3a3a;
    --text: #e8e8e8;
    --text-dim: #888;
    --text-muted: #555;
    --accent: #c4a265;
    --accent-dim: #8a7245;
    --clarity: #4a9e6a;
    --turbulent: #c4a265;
    --compressed: #b85450;
    --danger: #b85450;
    --safe: #4a9e6a;
    --radius: 8px;
    --radius-lg: 12px;
  }

  body {
    font-family: 'DM Sans', -apple-system, sans-serif;
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
    min-height: 100dvh;
    overflow-x: hidden;
    -webkit-font-smoothing: antialiased;
    -webkit-tap-highlight-color: transparent;
  }

  #root {
    min-height: 100vh;
    min-height: 100dvh;
  }

  .spex-app {
    max-width: 480px;
    margin: 0 auto;
    padding: 0 20px;
    padding-top: env(safe-area-inset-top, 20px);
    padding-bottom: calc(env(safe-area-inset-bottom, 20px) + 20px);
    min-height: 100vh;
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
  }

  .spex-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 0 16px;
    border-bottom: 1px solid var(--border);
    margin-bottom: 24px;
  }

  .spex-logo {
    font-family: 'JetBrains Mono', monospace;
    font-size: 20px;
    font-weight: 600;
    letter-spacing: 4px;
    color: var(--text);
    text-transform: uppercase;
  }

  .spex-state-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: var(--text-muted);
    letter-spacing: 1px;
  }

  .spex-content {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .state-title {
    font-size: 24px;
    font-weight: 600;
    margin-bottom: 8px;
    line-height: 1.2;
  }

  .state-subtitle {
    font-size: 14px;
    color: var(--text-dim);
    margin-bottom: 28px;
    line-height: 1.5;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 14px 24px;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;
    width: 100%;
    text-align: center;
    -webkit-user-select: none;
    user-select: none;
  }

  .btn:active {
    transform: scale(0.98);
    background: var(--surface-2);
  }

  .btn-primary {
    background: var(--accent);
    color: #0a0a0a;
    border-color: var(--accent);
    font-weight: 600;
  }

  .btn-primary:active {
    background: var(--accent-dim);
  }

  .btn-primary:disabled {
    opacity: 0.3;
    cursor: not-allowed;
    transform: none;
  }

  .btn-danger {
    border-color: var(--danger);
    color: var(--danger);
  }

  .btn-small {
    padding: 10px 16px;
    font-size: 13px;
  }

  .btn-group {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 16px;
  }

  .btn-row {
    display: flex;
    gap: 10px;
  }

  .btn-row .btn {
    flex: 1;
  }

  .tag-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 20px;
  }

  .tag {
    padding: 10px 16px;
    border-radius: 20px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text-dim);
    font-size: 13px;
    cursor: pointer;
    transition: all 0.15s ease;
    -webkit-user-select: none;
    user-select: none;
  }

  .tag.selected {
    border-color: var(--accent);
    color: var(--accent);
    background: rgba(196, 162, 101, 0.1);
  }

  .tag:active {
    transform: scale(0.96);
  }

  .input-area {
    width: 100%;
    padding: 14px 16px;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    resize: none;
    outline: none;
    transition: border-color 0.15s;
    line-height: 1.5;
  }

  .input-area:focus {
    border-color: var(--accent-dim);
  }

  .char-count {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: var(--text-muted);
    text-align: right;
    margin-top: 6px;
  }

  .char-count.over {
    color: var(--danger);
  }

  .mode-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 12px 20px;
    border-radius: var(--radius-lg);
    font-family: 'JetBrains Mono', monospace;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 1px;
    margin-bottom: 20px;
  }

  .mode-badge.clarity {
    background: rgba(74, 158, 106, 0.1);
    border: 1px solid rgba(74, 158, 106, 0.3);
    color: var(--clarity);
  }

  .mode-badge.turbulent {
    background: rgba(196, 162, 101, 0.1);
    border: 1px solid rgba(196, 162, 101, 0.3);
    color: var(--turbulent);
  }

  .mode-badge.compressed {
    background: rgba(184, 84, 80, 0.1);
    border: 1px solid rgba(184, 84, 80, 0.3);
    color: var(--compressed);
  }

  .mode-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
  }

  .constraint-section {
    margin-bottom: 20px;
  }

  .constraint-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    letter-spacing: 1px;
    color: var(--text-muted);
    text-transform: uppercase;
    margin-bottom: 10px;
  }

  .constraint-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .constraint-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    font-size: 14px;
    color: var(--text-dim);
  }

  .constraint-item .remove-btn {
    margin-left: auto;
    background: none;
    border: none;
    color: var(--text-muted);
    cursor: pointer;
    font-size: 16px;
    padding: 2px 6px;
  }

  .option-card {
    padding: 16px;
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    background: var(--surface);
    margin-bottom: 10px;
  }

  .option-card-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
  }

  .option-letter {
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    font-weight: 600;
    color: var(--accent);
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--accent-dim);
    border-radius: 6px;
    flex-shrink: 0;
  }

  .timer-display {
    font-family: 'JetBrains Mono', monospace;
    font-size: 48px;
    font-weight: 300;
    text-align: center;
    margin: 20px 0;
    letter-spacing: 4px;
  }

  .timer-display.locked {
    color: var(--danger);
  }

  .timer-display.unlocked {
    color: var(--safe);
  }

  .review-section {
    padding: 16px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    margin-bottom: 12px;
  }

  .review-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    letter-spacing: 1px;
    color: var(--text-muted);
    text-transform: uppercase;
    margin-bottom: 6px;
  }

  .review-value {
    font-size: 14px;
    color: var(--text-dim);
    line-height: 1.5;
  }

  .breathing-circle {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    border: 2px solid var(--accent-dim);
    margin: 30px auto;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    color: var(--text-dim);
    animation: breathe 8s ease-in-out infinite;
  }

  @keyframes breathe {
    0%, 100% { transform: scale(0.85); opacity: 0.5; }
    25% { transform: scale(1); opacity: 1; }
    50% { transform: scale(0.85); opacity: 0.5; }
    75% { transform: scale(1); opacity: 1; }
  }

  .breathing-label {
    text-align: center;
    font-size: 14px;
    color: var(--text-dim);
    margin-bottom: 8px;
  }

  .exit-btn {
    position: fixed;
    bottom: calc(env(safe-area-inset-bottom, 20px) + 20px);
    right: 20px;
    background: var(--surface);
    border: 1px solid var(--border);
    color: var(--text-muted);
    width: 44px;
    height: 44px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 18px;
    z-index: 100;
    transition: all 0.15s;
  }

  .exit-btn:active {
    background: var(--danger);
    color: white;
    border-color: var(--danger);
  }

  .export-platform-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-bottom: 16px;
  }

  .platform-btn {
    padding: 14px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--text-dim);
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    text-align: center;
    transition: all 0.15s;
  }

  .platform-btn.selected {
    border-color: var(--accent);
    color: var(--accent);
    background: rgba(196, 162, 101, 0.08);
  }

  .platform-btn:active {
    transform: scale(0.97);
  }

  .steady-state-icon {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    border: 2px solid var(--safe);
    margin: 20px auto;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--safe);
    font-size: 32px;
  }

  .privacy-note {
    font-size: 11px;
    color: var(--text-muted);
    text-align: center;
    margin-top: 12px;
    line-height: 1.4;
    padding: 0 10px;
  }

  .copy-fallback {
    width: 100%;
    padding: 12px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    color: var(--text-dim);
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    resize: vertical;
    min-height: 120px;
    margin-top: 12px;
  }

  .spacer { flex: 1; }

  .fade-in {
    animation: fadeIn 0.3s ease;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .divider {
    height: 1px;
    background: var(--border);
    margin: 20px 0;
  }
`

// ── Constants ───────────────────────────────────
const PRESSURE_TAGS = [
  'Urgency', 'Fear', 'Anger', 'Shame',
  'Guilt', 'Confusion', 'Grief', 'Overwhelm'
]

const DECISION_TYPES = [
  'Career / Work', 'Relationship', 'Financial', 'Health',
  'Boundary', 'Creative', 'Logistical', 'Identity'
]

const OPTION_LETTERS = ['A', 'B', 'C', 'D']

const PLATFORMS = [
  { id: 'claude', name: 'Claude' },
  { id: 'chatgpt', name: 'ChatGPT' },
  { id: 'gemini', name: 'Gemini' },
  { id: 'grok', name: 'Grok' },
  { id: 'other', name: 'Other' }
]

// ── ERI Prompt Generator ────────────────────────
function generateERIPrompt(session, platform) {
  return `═══════════════════════════════════════════
SPEX SESSION — ERI Decision Support Export
Platform: ${platform}
═══════════════════════════════════════════

OPERATING DIRECTIVE:
You are receiving a completed Spex decision-support session.
Operate under ERI (Emotional Reasoning Intelligence) constraints:

- Treat emotions as data, not directives
- Do NOT make recommendations
- Do NOT escalate urgency
- Reflect structure, return authority to the user
- Default to Steady State before analysis
- If the user is in Compressed or Turbulent mode, slow pacing

ERI THREE CLARITY QUESTIONS:
1. Who benefits from this being believed?
2. What emotion is triggered to make it stick?
3. What disappears if I don't react?

═══════════════════════════════════════════
SESSION DATA
═══════════════════════════════════════════

MODE: ${session.mode}
PRESSURE SIGNALS: ${session.pressureTags.join(', ') || 'None selected'}
CONTEXT: ${session.context || 'Not provided'}
DECISION TYPE: ${session.decisionType || 'Not specified'}

CONSTRAINTS (Changeable):
${session.changeable.length ? session.changeable.map(c => `• ${c}`).join('\n') : 'None listed'}

CONSTRAINTS (Unchangeable):
${session.unchangeable.length ? session.unchangeable.map(c => `• ${c}`).join('\n') : 'None listed'}

OPTIONS GENERATED:
${session.options.filter(o => o.trim()).map((o, i) => `${OPTION_LETTERS[i]}. ${o}`).join('\n') || 'None listed'}

PRE-MORTEM: ${session.preMortem || 'Not provided'}
COMMITMENT (Smallest Next Step): ${session.commitment || 'Not provided'}
STOP RULE: ${session.stopRule || 'Not provided'}

═══════════════════════════════════════════

The user has completed their Spex session and reached Steady State.
Help them think clearly about their decision using ERI constraints.
Do not lead. Reflect. The human decides.

⚠️ PRIVACY NOTE: This prompt contains session details.
Only paste into a platform you trust.
═══════════════════════════════════════════`
}

// ── Main App ────────────────────────────────────
export default function Spex() {
  const [state, setState] = useState(0) // 0 = welcome, 1-10 = S1-S10
  const [session, setSession] = useState({
    mode: '',
    pressureTags: [],
    context: '',
    decisionType: '',
    changeable: [],
    unchangeable: [],
    options: ['', ''],
    preMortem: '',
    commitment: '',
    stopRule: '',
    platform: ''
  })

  // S1 breathing state
  const [breathCount, setBreathCount] = useState(0)
  const [breathPhase, setBreathPhase] = useState('ready')

  // S8 Circuit Breaker state
  const [timerSeconds, setTimerSeconds] = useState(0)
  const [timerRunning, setTimerRunning] = useState(false)
  const [timerComplete, setTimerComplete] = useState(false)
  const timerRef = useRef(null)

  // Export state
  const [copied, setCopied] = useState(false)
  const [showFallback, setShowFallback] = useState(false)

  // Temp inputs for constraint entry
  const [tempChangeable, setTempChangeable] = useState('')
  const [tempUnchangeable, setTempUnchangeable] = useState('')

  // Detect mode from pressure tags
  const detectMode = useCallback((tags) => {
    if (tags.length === 0) return 'CLARITY'
    if (tags.length >= 4) return 'COMPRESSED'
    if (tags.length >= 2) return 'TURBULENT'
    return 'CLARITY'
  }, [])

  // Get timer requirement based on mode
  const getTimerRequirement = useCallback(() => {
    if (session.mode === 'COMPRESSED') return 30
    if (session.mode === 'TURBULENT') return 10
    return 0
  }, [session.mode])

  // Get pre-mortem requirement based on mode
  const getPreMortemMin = useCallback(() => {
    if (session.mode === 'COMPRESSED') return 60
    if (session.mode === 'TURBULENT') return 30
    return 0
  }, [session.mode])

  // Timer effect
  useEffect(() => {
    if (timerRunning && timerSeconds > 0) {
      timerRef.current = setTimeout(() => {
        setTimerSeconds(s => s - 1)
      }, 1000)
    } else if (timerRunning && timerSeconds === 0) {
      setTimerRunning(false)
      setTimerComplete(true)
    }
    return () => clearTimeout(timerRef.current)
  }, [timerRunning, timerSeconds])

  // Breathing timer
  useEffect(() => {
    if (breathPhase === 'active') {
      const interval = setInterval(() => {
        setBreathCount(c => {
          if (c >= 3) {
            setBreathPhase('done')
            clearInterval(interval)
            return 3
          }
          return c + 1
        })
      }, 8000)
      return () => clearInterval(interval)
    }
  }, [breathPhase])

  const updateSession = (key, value) => {
    setSession(prev => ({ ...prev, [key]: value }))
  }

  const togglePressureTag = (tag) => {
    setSession(prev => {
      const tags = prev.pressureTags.includes(tag)
        ? prev.pressureTags.filter(t => t !== tag)
        : [...prev.pressureTags, tag]
      return { ...prev, pressureTags: tags, mode: detectMode(tags) }
    })
  }

  const addConstraint = (type) => {
    const value = type === 'changeable' ? tempChangeable : tempUnchangeable
    if (!value.trim()) return
    setSession(prev => ({
      ...prev,
      [type]: [...prev[type], value.trim()]
    }))
    if (type === 'changeable') setTempChangeable('')
    else setTempUnchangeable('')
  }

  const removeConstraint = (type, index) => {
    setSession(prev => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== index)
    }))
  }

  const updateOption = (index, value) => {
    setSession(prev => {
      const opts = [...prev.options]
      opts[index] = value
      return { ...prev, options: opts }
    })
  }

  const addOption = () => {
    if (session.options.length < 4) {
      setSession(prev => ({ ...prev, options: [...prev.options, ''] }))
    }
  }

  const removeOption = (index) => {
    if (session.options.length > 2) {
      setSession(prev => ({
        ...prev,
        options: prev.options.filter((_, i) => i !== index)
      }))
    }
  }

  const startTimer = () => {
    const req = getTimerRequirement()
    if (req > 0) {
      setTimerSeconds(req)
      setTimerRunning(true)
    } else {
      setTimerComplete(true)
    }
  }

  const canCommit = () => {
    const pmMin = getPreMortemMin()
    if (pmMin > 0 && session.preMortem.length < pmMin) return false
    if (!timerComplete) return false
    return true
  }

  const handleCopyExport = async () => {
    const prompt = generateERIPrompt(session, session.platform)
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setShowFallback(true)
    }
  }

  const reset = () => {
    setState(0)
    setSession({
      mode: '', pressureTags: [], context: '', decisionType: '',
      changeable: [], unchangeable: [], options: ['', ''],
      preMortem: '', commitment: '', stopRule: '', platform: ''
    })
    setBreathCount(0)
    setBreathPhase('ready')
    setTimerSeconds(0)
    setTimerRunning(false)
    setTimerComplete(false)
    setCopied(false)
    setShowFallback(false)
    setTempChangeable('')
    setTempUnchangeable('')
  }

  // ── Render States ────────────────────────────
  const renderState = () => {
    switch (state) {
      // ── Welcome ──
      case 0:
        return (
          <div className="fade-in">
            <div style={{ marginTop: '20vh', textAlign: 'center' }}>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '32px',
                fontWeight: 600,
                letterSpacing: '8px',
                marginBottom: '12px'
              }}>SPEX</div>
              <div style={{
                fontSize: '13px',
                color: 'var(--text-muted)',
                letterSpacing: '2px',
                marginBottom: '48px'
              }}>HUMAN GLASSES FOR AI</div>
              <button className="btn btn-primary" onClick={() => setState(1)}>
                Begin
              </button>
              <div style={{
                fontSize: '11px',
                color: 'var(--text-muted)',
                marginTop: '24px',
                lineHeight: 1.6
              }}>
                Not a medical product.<br />
                You decide. Spex reflects.
              </div>
            </div>
          </div>
        )

      // ── S1: Grounding ──
      case 1:
        return (
          <div className="fade-in">
            <div className="state-title">Ground</div>
            <div className="state-subtitle">
              Take three breaths before we start. No rush.
            </div>
            {breathPhase === 'ready' && (
              <button className="btn" onClick={() => setBreathPhase('active')}>
                Start Breathing
              </button>
            )}
            {breathPhase === 'active' && (
              <>
                <div className="breathing-circle">
                  {breathCount + 1} / 3
                </div>
                <div className="breathing-label">Breathe with the circle</div>
              </>
            )}
            {breathPhase === 'done' && (
              <>
                <div className="breathing-circle" style={{ animation: 'none', opacity: 0.6 }}>
                  ✓
                </div>
                <div style={{ marginTop: '20px' }}>
                  <button className="btn btn-primary" onClick={() => setState(2)}>
                    Continue
                  </button>
                </div>
              </>
            )}
          </div>
        )

      // ── S2: Mode Check ──
      case 2:
        return (
          <div className="fade-in">
            <div className="state-title">Mode Check</div>
            <div className="state-subtitle">
              This is read-only. Your mode is detected from your signals in the next step.
              For now, notice how you feel without labeling it.
            </div>
            <div className="mode-badge clarity">
              <span className="mode-dot" />
              CLARITY (default)
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '24px' }}>
              Mode will update after Signal Scan.
            </div>
            <button className="btn btn-primary" onClick={() => setState(3)}>
              Continue to Signal Scan
            </button>
          </div>
        )

      // ── S3: Signal Scan ──
      case 3:
        return (
          <div className="fade-in">
            <div className="state-title">Signal Scan</div>
            <div className="state-subtitle">
              Select any pressure signals you're feeling right now. Pick as many as apply.
            </div>
            <div className="tag-grid">
              {PRESSURE_TAGS.map(tag => (
                <div
                  key={tag}
                  className={`tag ${session.pressureTags.includes(tag) ? 'selected' : ''}`}
                  onClick={() => togglePressureTag(tag)}
                >
                  {tag}
                </div>
              ))}
            </div>
            {session.pressureTags.length > 0 && (
              <div className={`mode-badge ${session.mode.toLowerCase()}`} style={{ marginTop: '8px' }}>
                <span className="mode-dot" />
                {session.mode}
              </div>
            )}
            <button className="btn btn-primary" onClick={() => {
              if (!session.mode) updateSession('mode', 'CLARITY')
              setState(4)
            }}>
              Continue
            </button>
          </div>
        )

      // ── S4: Context Sentence ──
      case 4:
        return (
          <div className="fade-in">
            <div className="state-title">Context</div>
            <div className="state-subtitle">
              In one sentence, what's the situation? (140 characters max)
            </div>
            <textarea
              className="input-area"
              rows={3}
              maxLength={140}
              value={session.context}
              onChange={(e) => updateSession('context', e.target.value)}
              placeholder="What's happening right now?"
            />
            <div className={`char-count ${session.context.length > 130 ? 'over' : ''}`}>
              {session.context.length}/140
            </div>
            <div style={{ marginTop: '16px' }}>
              <button
                className="btn btn-primary"
                disabled={!session.context.trim()}
                onClick={() => setState(5)}
              >
                Continue
              </button>
            </div>
          </div>
        )

      // ── S5: Constraints Split ──
      case 5:
        return (
          <div className="fade-in">
            <div className="state-title">Constraints</div>
            <div className="state-subtitle">
              Separate what you can change from what you can't.
            </div>

            <div className="constraint-section">
              <div className="constraint-label">Changeable</div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <input
                  className="input-area"
                  style={{ flex: 1 }}
                  value={tempChangeable}
                  onChange={(e) => setTempChangeable(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addConstraint('changeable')}
                  placeholder="Add a changeable constraint"
                />
                <button className="btn btn-small" style={{ width: 'auto' }} onClick={() => addConstraint('changeable')}>+</button>
              </div>
              <div className="constraint-list">
                {session.changeable.map((c, i) => (
                  <div key={i} className="constraint-item">
                    <span style={{ color: 'var(--safe)' }}>↻</span> {c}
                    <button className="remove-btn" onClick={() => removeConstraint('changeable', i)}>×</button>
                  </div>
                ))}
              </div>
            </div>

            <div className="constraint-section">
              <div className="constraint-label">Unchangeable</div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <input
                  className="input-area"
                  style={{ flex: 1 }}
                  value={tempUnchangeable}
                  onChange={(e) => setTempUnchangeable(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addConstraint('unchangeable')}
                  placeholder="Add an unchangeable constraint"
                />
                <button className="btn btn-small" style={{ width: 'auto' }} onClick={() => addConstraint('unchangeable')}>+</button>
              </div>
              <div className="constraint-list">
                {session.unchangeable.map((c, i) => (
                  <div key={i} className="constraint-item">
                    <span style={{ color: 'var(--danger)' }}>◆</span> {c}
                    <button className="remove-btn" onClick={() => removeConstraint('unchangeable', i)}>×</button>
                  </div>
                ))}
              </div>
            </div>

            <button className="btn btn-primary" onClick={() => setState(6)}>
              Continue
            </button>
          </div>
        )

      // ── S6: Decision Type ──
      case 6:
        return (
          <div className="fade-in">
            <div className="state-title">Decision Type</div>
            <div className="state-subtitle">
              What kind of decision is this?
            </div>
            <div className="tag-grid">
              {DECISION_TYPES.map(type => (
                <div
                  key={type}
                  className={`tag ${session.decisionType === type ? 'selected' : ''}`}
                  onClick={() => updateSession('decisionType', type)}
                >
                  {type}
                </div>
              ))}
            </div>
            <button
              className="btn btn-primary"
              disabled={!session.decisionType}
              onClick={() => setState(7)}
            >
              Continue
            </button>
          </div>
        )

      // ── S7: Options Generation ──
      case 7:
        return (
          <div className="fade-in">
            <div className="state-title">Options</div>
            <div className="state-subtitle">
              Generate 2–4 options. These are yours — Spex doesn't suggest.
            </div>
            {session.options.map((opt, i) => (
              <div key={i} className="option-card">
                <div className="option-card-header">
                  <div className="option-letter">{OPTION_LETTERS[i]}</div>
                  {session.options.length > 2 && (
                    <button
                      className="remove-btn"
                      style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                      onClick={() => removeOption(i)}
                    >×</button>
                  )}
                </div>
                <textarea
                  className="input-area"
                  rows={2}
                  value={opt}
                  onChange={(e) => updateOption(i, e.target.value)}
                  placeholder={`Option ${OPTION_LETTERS[i]}`}
                />
              </div>
            ))}
            {session.options.length < 4 && (
              <button className="btn btn-small" onClick={addOption} style={{ marginBottom: '16px' }}>
                + Add Option
              </button>
            )}
            <button
              className="btn btn-primary"
              disabled={session.options.filter(o => o.trim()).length < 2}
              onClick={() => {
                startTimer()
                setState(8)
              }}
            >
              Continue to Review
            </button>
          </div>
        )

      // ── S8: Circuit Breaker ──
      case 8: {
        const timerReq = getTimerRequirement()
        const pmMin = getPreMortemMin()
        return (
          <div className="fade-in">
            <div className="state-title">Circuit Breaker</div>
            <div className="state-subtitle">
              {session.mode === 'CLARITY'
                ? 'Review your session before committing.'
                : `${session.mode} mode detected. Slow down before deciding.`
              }
            </div>

            {timerReq > 0 && (
              <>
                <div className={`timer-display ${timerComplete ? 'unlocked' : 'locked'}`}>
                  {timerComplete ? '✓' : `${Math.floor(timerSeconds / 60)}:${(timerSeconds % 60).toString().padStart(2, '0')}`}
                </div>
                <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '20px' }}>
                  {timerComplete ? 'Timer complete' : `Wait ${timerReq}s before proceeding`}
                </div>
              </>
            )}

            <div className="review-section">
              <div className="review-label">Mode</div>
              <div className="review-value">{session.mode}</div>
            </div>
            <div className="review-section">
              <div className="review-label">Signals</div>
              <div className="review-value">{session.pressureTags.join(', ') || 'None'}</div>
            </div>
            <div className="review-section">
              <div className="review-label">Context</div>
              <div className="review-value">{session.context}</div>
            </div>
            <div className="review-section">
              <div className="review-label">Options</div>
              <div className="review-value">
                {session.options.filter(o => o.trim()).map((o, i) => (
                  <div key={i}><strong>{OPTION_LETTERS[i]}.</strong> {o}</div>
                ))}
              </div>
            </div>

            {pmMin > 0 && (
              <>
                <div style={{ marginTop: '16px' }}>
                  <div className="constraint-label">
                    Pre-Mortem ({session.preMortem.length}/{pmMin} min)
                  </div>
                  <textarea
                    className="input-area"
                    rows={3}
                    value={session.preMortem}
                    onChange={(e) => updateSession('preMortem', e.target.value)}
                    placeholder="What could go wrong with your top choice?"
                  />
                </div>
              </>
            )}

            <div style={{ marginTop: '16px' }}>
              <button
                className="btn btn-primary"
                disabled={!canCommit()}
                onClick={() => setState(9)}
              >
                {canCommit() ? 'Continue to Commitment' : 'Complete requirements above'}
              </button>
            </div>
          </div>
        )
      }

      // ── S9: Commitment ──
      case 9:
        return (
          <div className="fade-in">
            <div className="state-title">Commit</div>
            <div className="state-subtitle">
              What is the smallest next step? And when do you stop?
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div className="constraint-label">Smallest Next Step</div>
              <textarea
                className="input-area"
                rows={2}
                value={session.commitment}
                onChange={(e) => updateSession('commitment', e.target.value)}
                placeholder="One concrete, reversible action"
              />
            </div>

            <div style={{ marginBottom: '24px' }}>
              <div className="constraint-label">Stop Rule</div>
              <textarea
                className="input-area"
                rows={2}
                value={session.stopRule}
                onChange={(e) => updateSession('stopRule', e.target.value)}
                placeholder="If ___ happens, I stop and reassess"
              />
            </div>

            <button
              className="btn btn-primary"
              disabled={!session.commitment.trim() || !session.stopRule.trim()}
              onClick={() => setState(10)}
            >
              Reach Steady State
            </button>
          </div>
        )

      // ── S10: Release + Export ──
      case 10:
        return (
          <div className="fade-in">
            <div className="steady-state-icon">◉</div>
            <div className="state-title" style={{ textAlign: 'center' }}>Steady State</div>
            <div className="state-subtitle" style={{ textAlign: 'center' }}>
              Session complete. You're grounded. You decide.
            </div>

            <div className="divider" />

            <div style={{ marginBottom: '16px' }}>
              <div className="constraint-label">Export to AI (Optional)</div>
              <div className="state-subtitle" style={{ marginBottom: '12px' }}>
                Copy your session as an ERI-constrained prompt for any AI platform.
              </div>
              <div className="export-platform-grid">
                {PLATFORMS.map(p => (
                  <div
                    key={p.id}
                    className={`platform-btn ${session.platform === p.id ? 'selected' : ''}`}
                    onClick={() => updateSession('platform', p.id)}
                  >
                    {p.name}
                  </div>
                ))}
              </div>
              {session.platform && (
                <>
                  <button className="btn btn-primary" onClick={handleCopyExport}>
                    {copied ? '✓ Copied to Clipboard' : 'Copy ERI Prompt'}
                  </button>
                  {showFallback && (
                    <textarea
                      className="copy-fallback"
                      readOnly
                      value={generateERIPrompt(session, session.platform)}
                      onFocus={(e) => e.target.select()}
                    />
                  )}
                  <div className="privacy-note">
                    This prompt contains your session details.<br />
                    Paste only into a platform you trust.
                  </div>
                </>
              )}
            </div>

            <div className="divider" />

            <button className="btn" onClick={reset}>
              New Session
            </button>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <>
      <style>{styles}</style>
      <div className="spex-app">
        <div className="spex-header">
          <div className="spex-logo">SPEX</div>
          <div className="spex-state-label">
            {state === 0 ? 'v3.0' : `S${state} / 10`}
          </div>
        </div>
        <div className="spex-content">
          {renderState()}
        </div>
        {state > 0 && state < 10 && (
          <button className="exit-btn" onClick={reset} title="Exit session">
            ✕
          </button>
        )}
      </div>
    </>
  )
}
