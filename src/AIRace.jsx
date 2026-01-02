import React, { useState, useEffect, useRef } from 'react';

const DAY_MS = 1000 * 60 * 60 * 24;

const parseLocalISODate = (isoDate) => {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const aiModels = [
  // Baselines (Jan 1)
  { date: '2025-01-01', company: 'OpenAI', score: 1280, name: 'GPT-4o', baseline: true },
  { date: '2025-01-01', company: 'Google', score: 1260, name: 'Gemini 1.5 Pro', baseline: true },
  { date: '2025-01-01', company: 'Anthropic', score: 1270, name: 'Claude 3.5 Sonnet', baseline: true },
  { date: '2025-01-01', company: 'DeepSeek', score: 1180, name: 'DeepSeek V3', baseline: true },
  { date: '2025-01-01', company: 'Meta', score: 1150, name: 'Llama 3.1', baseline: true },
  { date: '2025-01-01', company: 'xAI', score: 1200, name: 'Grok 2', baseline: true },
  { date: '2025-01-01', company: 'Mistral', score: 1180, name: 'Mistral Large 2', baseline: true },
  { date: '2025-01-01', company: 'Other', score: 1160, name: 'Qwen 2.5', baseline: true },

  // January
  { date: '2025-01-20', company: 'DeepSeek', score: 1320, name: 'DeepSeek-R1', note: 'First major reasoning release' },
  { date: '2025-01-20', company: 'DeepSeek', score: 1290, name: 'R1-Distill-70B', note: 'Distilled variant' },
  { date: '2025-01-28', company: 'Other', score: 1240, name: 'Qwen2.5-Max', note: 'Alibaba flagship' },
  { date: '2025-01-30', company: 'Google', score: 1290, name: 'Gemini 2.0 Flash' },
  { date: '2025-01-31', company: 'OpenAI', score: 1340, name: 'o3-mini', note: 'Low/Med/High variants' },

  // February
  { date: '2025-02-05', company: 'Google', score: 1310, name: 'Gemini 2.0 Pro' },
  { date: '2025-02-17', company: 'xAI', score: 1350, name: 'Grok 3', note: 'Includes Mini Beta' },
  { date: '2025-02-17', company: 'Mistral', score: 1220, name: 'Mistral Saba', note: 'Arabic/South Asian' },
  { date: '2025-02-24', company: 'Anthropic', score: 1340, name: 'Claude 3.7 Sonnet', note: 'Hybrid reasoning' },
  { date: '2025-02-25', company: 'Google', score: 1295, name: 'Gemini 2.0 Flash-Lite' },
  { date: '2025-02-26', company: 'Other', score: 1200, name: 'Inception Mercury', note: 'First commercial dLLM' },
  { date: '2025-02-27', company: 'OpenAI', score: 1360, name: 'GPT-4.5 Orion', note: 'Discontinued Aug' },

  // March
  { date: '2025-03-18', company: 'Meta', score: 1240, name: 'Nemotron Super 49B', note: 'NVIDIA collab' },
  { date: '2025-03-18', company: 'Mistral', score: 1250, name: 'Mistral Small 3' },

  // April
  { date: '2025-04-05', company: 'Meta', score: 1320, name: 'Llama 4', note: 'Scout & Maverick' },
  { date: '2025-04-14', company: 'OpenAI', score: 1380, name: 'GPT-4.1', note: 'Mini/Nano variants' },
  { date: '2025-04-16', company: 'OpenAI', score: 1420, name: 'o3', note: 'Full reasoning' },
  { date: '2025-04-16', company: 'OpenAI', score: 1390, name: 'o4-mini' },
  { date: '2025-04-28', company: 'Other', score: 1350, name: 'Qwen3', note: '32B/235B variants' },
  { date: '2025-04-30', company: 'DeepSeek', score: 1360, name: 'Prover-V2', note: '671B theorem proving' },
  { date: '2025-04-15', company: 'Other', score: 1280, name: 'Phi-4 Reasoning', note: 'Microsoft' },

  // May
  { date: '2025-05-22', company: 'Anthropic', score: 1400, name: 'Claude 4 Opus', note: 'Major release' },
  { date: '2025-05-22', company: 'Anthropic', score: 1380, name: 'Claude 4 Sonnet' },

  // June
  { date: '2025-06-10', company: 'OpenAI', score: 1450, name: 'o3-pro', note: 'Reasoning leader' },
  { date: '2025-06-17', company: 'Google', score: 1380, name: 'Gemini 2.5 Pro' },
  { date: '2025-06-17', company: 'Google', score: 1360, name: 'Gemini 2.5 Flash' },
  { date: '2025-06-17', company: 'Google', score: 1340, name: 'Gemini 2.5 Flash-Lite' },
  { date: '2025-06-15', company: 'Mistral', score: 1270, name: 'Mistral Small 3.1' },

  // July
  { date: '2025-07-07', company: 'Other', score: 1300, name: 'Morph V3 Large', note: 'Coding Agent' },
  { date: '2025-07-09', company: 'xAI', score: 1430, name: 'Grok 4', note: 'Includes Fast variant' },

  // August
  { date: '2025-08-05', company: 'OpenAI', score: 1440, name: 'GPT-OSS', note: 'Open-weight' },
  { date: '2025-08-05', company: 'Anthropic', score: 1430, name: 'Claude Opus 4.1', note: 'Agentic' },
  { date: '2025-08-07', company: 'OpenAI', score: 1480, name: 'GPT-5', note: 'Flagship release' },
  { date: '2025-08-15', company: 'DeepSeek', score: 1400, name: 'V3.1 Terminus', note: 'Agentic variant' },
  { date: '2025-08-26', company: 'Google', score: 1410, name: 'Nano Banana', note: 'Image gen viral' },

  // September
  { date: '2025-09-05', company: 'Other', score: 1420, name: 'Qwen3-Max', note: 'Closed-source flagship' },
  { date: '2025-09-29', company: 'Anthropic', score: 1460, name: 'Claude Sonnet 4.5', note: '#1 SWE-bench' },

  // October
  { date: '2025-10-15', company: 'Anthropic', score: 1420, name: 'Claude Haiku 4.5', note: 'Cost-efficient' },

  // November
  { date: '2025-11-12', company: 'OpenAI', score: 1510, name: 'GPT-5.1 Codex', note: 'Codex-Max variants' },
  { date: '2025-11-17', company: 'xAI', score: 1483, name: 'Grok 4.1', note: 'EQ benchmark leader' },
  { date: '2025-11-18', company: 'Google', score: 1501, name: 'Gemini 3 Pro', note: 'First 1500+ Elo' },
  { date: '2025-11-20', company: 'Google', score: 1490, name: 'Nano Banana Pro', note: 'Gemini 3 Image' },
  { date: '2025-11-24', company: 'Anthropic', score: 1495, name: 'Claude Opus 4.5', note: 'Most capable' },

  // December
  { date: '2025-12-01', company: 'DeepSeek', score: 1450, name: 'V3.2 Speciale', note: 'Math/Olympiad' },
  { date: '2025-12-02', company: 'Mistral', score: 1380, name: 'Mistral Large 3', note: '675B MoE' },
  { date: '2025-12-02', company: 'Mistral', score: 1300, name: 'Ministral 3', note: '8B/14B edge' },
  { date: '2025-12-15', company: 'Other', score: 1350, name: 'Nova Premier', note: 'Amazon' },
  { date: '2025-12-17', company: 'Google', score: 1520, name: 'Gemini 3 Flash' },
];

aiModels.forEach((m) => {
  m.dateObj = parseLocalISODate(m.date);
});

// Lines are rendered as "frontier" (non-decreasing) per company.
// Cache that displayed score so hover/tooltip aligns with the rendered path.
Object.keys(
  aiModels.reduce((acc, m) => {
    acc[m.company] = true;
    return acc;
  }, {}),
).forEach((company) => {
  const models = aiModels
    .filter((m) => m.company === company)
    .sort((a, b) => a.dateObj - b.dateObj);

  let maxSoFar = 0;
  models.forEach((m) => {
    maxSoFar = Math.max(maxSoFar, m.score);
    m.displayScore = maxSoFar;
  });
});

const companies = {
  OpenAI: { color: '#ef4444', label: 'OpenAI' },
  Google: { color: '#3b82f6', label: 'Google' },
  Anthropic: { color: '#f97316', label: 'Anthropic' },
  DeepSeek: { color: '#06b6d4', label: 'DeepSeek' },
  Meta: { color: '#a855f7', label: 'Meta' },
  xAI: { color: '#84cc16', label: 'xAI' },
  Mistral: { color: '#14b8a6', label: 'Mistral' },
  Other: { color: '#6b7280', label: 'Other' },
};

const eloToIQ = (elo) => Math.round(100 + (elo - 1200) * 0.15);
const eloToPercentile = (elo) => Math.min(99.99, Math.max(1, 50 + (elo - 1200) * 0.15));

export default function AIRace() {
  // Use local timezone dates to avoid Dec 31 / Jan 1 confusion
  const [currentDate, setCurrentDate] = useState(new Date(2025, 0, 1));
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(60);
  const [showProjection, setShowProjection] = useState(false);
  const [hoveredModel, setHoveredModel] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const svgRef = useRef(null);
  const intervalRef = useRef(null);

  const startDate = new Date(2025, 0, 1);
  const endDate = new Date(2025, 11, 31);
  
  const visibleModels = aiModels.filter(m => 
    m.dateObj <= currentDate && !m.baseline
  );

  const getCurrentScores = () => {
    const scores = {};
    Object.keys(companies).forEach(c => {
      const models = aiModels
        .filter(m => m.company === c && m.dateObj <= currentDate)
        .sort((a, b) => b.dateObj - a.dateObj);
      scores[c] = models[0]?.score || null;
    });
    return scores;
  };

  const getMaxScore = () => {
    const scores = Object.values(getCurrentScores()).filter(Boolean);
    return Math.max(...scores, 1280);
  };

  const getYearGain = () => getMaxScore() - 1280;

  // Projection data
  const projectionYears = [2025, 2026, 2027, 2028, 2029, 2030];
  const yearlyGain = 240; // Elo points per year based on 2025
  // Projection starts from the actual 2025 peak (maxScore), then adds +yearlyGain per year.
  const getProjectedElo = (year) => maxScore + (year - 2025) * yearlyGain;

  useEffect(() => {
    if (isPlaying) {
      const intervalMs = Math.max(16, 180 - speed * 1.5);
      intervalRef.current = setInterval(() => {
        setCurrentDate(prev => {
          const next = new Date(prev);
          next.setDate(next.getDate() + 1);
          if (next > endDate) {
            setIsPlaying(false);
            return endDate;
          }
          return next;
        });
      }, intervalMs);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, speed]);

  const getDayOfYear = (date) => Math.floor((date - startDate) / (1000 * 60 * 60 * 24));
  
  const currentScores = getCurrentScores();
  const maxScore = getMaxScore();
  const sortedCompanies = Object.entries(currentScores)
    .filter(([_, s]) => s)
    .sort((a, b) => b[1] - a[1]);

  // Chart bounds - TIGHTER now
  const minElo = 1140;
  const maxElo = showProjection ? 2500 : 1560;

  const dateToX = (dateValue, width) => {
    const date = dateValue instanceof Date ? dateValue : parseLocalISODate(dateValue);
    const days = (date - startDate) / DAY_MS;
    return 50 + (days / 365) * (width - 70);
  };

  const scoreToY = (score, height) => {
    const range = maxElo - minElo;
    return 20 + ((maxElo - score) / range) * (height - 50);
  };

  const getPath = (company, width, height) => {
    const pts = aiModels
      .filter(m => m.company === company && m.dateObj <= currentDate)
      .sort((a, b) => a.dateObj - b.dateObj);
    if (pts.length < 2) return '';

    // Convert to screen coordinates
    const points = pts.map(p => ({
      x: dateToX(p.dateObj, width),
      y: scoreToY(p.displayScore, height)
    }));

    // Build smooth bezier path
    if (points.length < 2) return '';
    let d = `M ${points[0].x},${points[0].y}`;

    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      // Control point at midpoint X, with Y values from each endpoint
      const cpX = (prev.x + curr.x) / 2;
      d += ` C ${cpX},${prev.y} ${cpX},${curr.y} ${curr.x},${curr.y}`;
    }

    return d;
  };

  // Get the current maximum score for a company (for dot positioning)
  const getCompanyMaxScore = (company) => {
    const pts = aiModels
      .filter(m => m.company === company && m.dateObj <= currentDate)
      .sort((a, b) => a.dateObj - b.dateObj);
    if (pts.length === 0) return null;

    const lastPt = pts[pts.length - 1];
    return { score: lastPt.displayScore, date: lastPt.dateObj };
  };

  const months = ['J','F','M','A','M','J','J','A','S','O','N','D'];

  // Find closest model to mouse position
  const findClosestModel = (mouseX, mouseY, width, height) => {
    const visiblePts = aiModels.filter(m => m.dateObj <= currentDate);
    let closest = null;
    let minDist = 20; // Max distance threshold in pixels

    visiblePts.forEach(model => {
      const x = dateToX(model.dateObj, width);
      const y = scoreToY(model.displayScore, height);
      const dist = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2);
      if (dist < minDist) {
        minDist = dist;
        closest = model;
      }
    });

    return closest;
  };

  // Handle mouse move on SVG
  const handleMouseMove = (e) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 400 / rect.width;
    const scaleY = 400 / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    const model = findClosestModel(mouseX, mouseY, 400, 400);
    setHoveredModel(model);
    setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const handleMouseLeave = () => {
    setHoveredModel(null);
  };

  // Grid lines based on mode
  const gridLines = showProjection 
    ? [1200, 1400, 1600, 1800, 2000, 2200, 2400]
    : [1200, 1300, 1400, 1500];

  return (
    <div style={{
      minHeight: '100vh',
      background: '#000',
      color: '#fff',
      fontFamily: "system-ui, -apple-system, sans-serif",
      padding: '16px',
    }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ 
          borderBottom: '1px solid #222', 
          paddingBottom: '12px', 
          marginBottom: '16px' 
        }}>
          <div style={{ 
            fontSize: '11px', 
            color: '#666', 
            letterSpacing: '1px',
            marginBottom: '4px',
          }}>
            {showProjection ? '2025-2030 AI PROJECTION' : '2025 AI MODEL RACE'}
          </div>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'baseline' 
          }}>
            <span style={{ fontSize: '24px', fontWeight: 600 }}>
              {showProjection ? 'If this continues...' : currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
            <span style={{ fontSize: '13px', color: '#666' }}>
              {visibleModels.length} models released
            </span>
          </div>
        </div>

        {/* Key metrics */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '1px',
          background: '#222',
          marginBottom: '16px',
        }}>
          <div style={{ background: '#000', padding: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#666', marginBottom: '6px', letterSpacing: '0.5px' }}>
              {showProjection ? '2030 ELO' : 'PEAK ELO'}
            </div>
            <div style={{ fontSize: '28px', fontWeight: 300 }}>
              {showProjection ? getProjectedElo(2030) : maxScore}
            </div>
          </div>
          <div style={{ background: '#000', padding: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#666', marginBottom: '6px', letterSpacing: '0.5px' }}>
              {showProjection ? '2030 IQ' : 'IQ EQUIVALENT'}
            </div>
            <div style={{ 
              fontSize: '28px', 
              fontWeight: 300, 
              color: showProjection ? '#ef4444' : '#22c55e' 
            }}>
              {showProjection ? eloToIQ(getProjectedElo(2030)) : eloToIQ(maxScore)}
            </div>
          </div>
          <div style={{ background: '#000', padding: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#666', marginBottom: '6px', letterSpacing: '0.5px' }}>
              {showProjection ? '5-YEAR GAIN' : 'YTD GAIN'}
            </div>
            <div style={{ fontSize: '28px', fontWeight: 300, color: '#3b82f6' }}>
              +{showProjection ? (yearlyGain * 5) : getYearGain()}
            </div>
          </div>
        </div>

        {/* Context box */}
        <div style={{
          background: showProjection ? '#1a0a0a' : '#0a0a0a',
          border: `1px solid ${showProjection ? '#3a1a1a' : '#1a1a1a'}`,
          padding: '12px 16px',
          marginBottom: '16px',
          fontSize: '12px',
          color: '#888',
          lineHeight: 1.5,
        }}>
          {showProjection ? (
            <>
              <strong style={{ color: '#ef4444' }}>Projection:</strong> At current pace (+{yearlyGain} Elo/year), 
              by 2030 AI reaches IQ <strong style={{ color: '#ef4444' }}>{eloToIQ(getProjectedElo(2030))}</strong>. 
              For reference, estimated IQ of von Neumann: 180. Einstein: 160. 
              <strong style={{ color: '#fff' }}> This is uncharted territory.</strong>
            </>
          ) : (
            <>
              <strong style={{ color: '#fff' }}>What this means:</strong> At IQ {eloToIQ(maxScore)}, 
              today's best AI outperforms <strong style={{ color: '#22c55e' }}>
              {eloToPercentile(maxScore).toFixed(1)}%</strong> of humans on reasoning benchmarks. 
              Started the year at IQ {eloToIQ(1280)}.
            </>
          )}
        </div>

        {/* Chart */}
        <div style={{ marginBottom: '16px', position: 'relative' }}>
          {showProjection ? (
            // Projection chart
            <svg viewBox="0 0 400 400" style={{ width: '100%', height: 'auto', display: 'block' }}>
              {/* Grid */}
              {gridLines.map(score => (
                <g key={score}>
                  <line x1={50} y1={scoreToY(score, 400)} x2={380} y2={scoreToY(score, 400)} stroke="#1a1a1a" />
                  <text x={46} y={scoreToY(score, 400)} fill="#444" fontSize="9" textAnchor="end" dominantBaseline="middle">
                    {score}
                  </text>
                </g>
              ))}
              
              {/* Year labels */}
              {projectionYears.map((year, i) => (
                <text
                  key={year}
                  x={50 + (i / 5) * 330}
                  y={390}
                  fill="#444"
                  fontSize="10"
                  textAnchor="middle"
                >
                  {year}
                </text>
              ))}

              {/* Full projection line (dashed) - from start of 2025 through 2030 */}
              <path
                d={`M 50,${scoreToY(getProjectedElo(2025), 400)} ` + projectionYears.map((year, i) => {
                  const x = 50 + (i / 5) * 330;
                  const y = scoreToY(getProjectedElo(year), 400);
                  return `L ${x},${y}`;
                }).join(' ')}
                fill="none"
                stroke="#ef4444"
                strokeWidth="2"
                strokeDasharray="8,4"
              />

              {/* Year dots - on the projected line */}
              {projectionYears.map((year, i) => {
                const projectedElo = getProjectedElo(year);
                const isActual = year === 2025;
                return (
                  <g key={`dot-${year}`}>
                    <circle
                      cx={50 + (i / 5) * 330}
                      cy={scoreToY(projectedElo, 400)}
                      r={isActual ? 6 : 5}
                      fill={isActual ? '#ef4444' : '#000'}
                      stroke="#ef4444"
                      strokeWidth="2"
                    />
                    <text
                      x={50 + (i / 5) * 330}
                      y={scoreToY(projectedElo, 400) - 14}
                      fill={isActual ? '#fff' : '#888'}
                      fontSize="10"
                      textAnchor="middle"
                      fontWeight={isActual ? 600 : 400}
                    >
                      IQ {eloToIQ(projectedElo)}
                    </text>
                  </g>
                );
              })}

              {/* Reference lines */}
              <line x1={50} y1={scoreToY(1680, 400)} x2={380} y2={scoreToY(1680, 400)} stroke="#333" strokeDasharray="4,4" />
              <text x={385} y={scoreToY(1680, 400)} fill="#555" fontSize="8" dominantBaseline="middle">Einstein ~160 IQ</text>
              
              <line x1={50} y1={scoreToY(1733, 400)} x2={380} y2={scoreToY(1733, 400)} stroke="#333" strokeDasharray="4,4" />
              <text x={385} y={scoreToY(1733, 400)} fill="#555" fontSize="8" dominantBaseline="middle">von Neumann ~180 IQ</text>
            </svg>
          ) : (
            <>
              <svg
                ref={svgRef}
                viewBox="0 0 400 400"
                style={{ width: '100%', height: 'auto', display: 'block', cursor: 'crosshair' }}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
              >
              {gridLines.map(score => (
                <g key={score}>
                  <line x1={50} y1={scoreToY(score, 400)} x2={380} y2={scoreToY(score, 400)} stroke="#1a1a1a" />
                  <text x={46} y={scoreToY(score, 400)} fill="#444" fontSize="9" textAnchor="end" dominantBaseline="middle">
                    {score}
                  </text>
                </g>
              ))}
              
              {months.map((m, i) => (
                <text key={i} x={50 + ((i + 0.5) / 12) * 330} y={390} fill="#444" fontSize="9" textAnchor="middle">
                  {m}
                </text>
              ))}

              <line x1={dateToX(currentDate, 400)} y1={20} x2={dateToX(currentDate, 400)} y2={370} stroke="#333" />

              {/* Render non-leader lines first */}
              {Object.entries(companies).map(([company, { color }]) => {
                if (company === sortedCompanies[0]?.[0]) return null;
                return (
                  <path
                    key={company}
                    d={getPath(company, 400, 400)}
                    fill="none"
                    stroke={color}
                    strokeWidth={2}
                    opacity={0.5}
                  />
                );
              })}

              {/* Render leader line on top with glow effect */}
              {sortedCompanies[0] && (
                <>
                  <path
                    d={getPath(sortedCompanies[0][0], 400, 400)}
                    fill="none"
                    stroke={companies[sortedCompanies[0][0]].color}
                    strokeWidth={6}
                    opacity={0.2}
                  />
                  <path
                    d={getPath(sortedCompanies[0][0], 400, 400)}
                    fill="none"
                    stroke={companies[sortedCompanies[0][0]].color}
                    strokeWidth={2}
                    opacity={1}
                  />
                </>
              )}

              {/* Dots at current max position for each company */}
              {Object.entries(companies).map(([company, { color }]) => {
                const maxData = getCompanyMaxScore(company);
                if (!maxData) return null;
                const isLeader = company === sortedCompanies[0]?.[0];
                return (
                  <circle
                    key={`dot-${company}`}
                    cx={dateToX(maxData.date, 400)}
                    cy={scoreToY(maxData.score, 400)}
                    r={isLeader ? 5 : 3}
                    fill={color}
                    opacity={isLeader ? 1 : 0.7}
                  />
                );
              })}

              {/* Hover highlight */}
              {hoveredModel && (
                <circle
                  cx={dateToX(hoveredModel.dateObj, 400)}
                  cy={scoreToY(hoveredModel.displayScore, 400)}
                  r={8}
                  fill="none"
                  stroke={companies[hoveredModel.company]?.color || '#fff'}
                  strokeWidth={2}
                  style={{ pointerEvents: 'none' }}
                />
              )}
            </svg>

            {/* Tooltip */}
            {hoveredModel && (
              <div
                style={{
                  position: 'absolute',
                  left: tooltipPos.x + 12,
                  top: tooltipPos.y - 10,
                  background: 'rgba(0, 0, 0, 0.9)',
                  border: `1px solid ${companies[hoveredModel.company]?.color || '#444'}`,
                  borderRadius: '4px',
                  padding: '8px 12px',
                  pointerEvents: 'none',
                  zIndex: 10,
                  minWidth: '140px',
                  transform: tooltipPos.x > 300 ? 'translateX(-120%)' : 'none',
                }}
              >
                <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '4px', color: companies[hoveredModel.company]?.color }}>
                  {hoveredModel.name}
                </div>
                <div style={{ fontSize: '11px', color: '#888', marginBottom: '2px' }}>
                  {companies[hoveredModel.company]?.label} · {hoveredModel.dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
                <div style={{ fontSize: '12px', display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                  <span>Elo: <strong>{hoveredModel.displayScore}</strong></span>
                  <span>IQ: <strong>{eloToIQ(hoveredModel.displayScore)}</strong></span>
                </div>
                {hoveredModel.note && (
                  <div style={{ fontSize: '10px', color: '#666', marginTop: '4px', fontStyle: 'italic' }}>
                    {hoveredModel.note}
                  </div>
                )}
              </div>
            )}
            </>
          )}
        </div>

        {/* Controls */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '8px',
          padding: '12px 0',
          borderTop: '1px solid #222',
          borderBottom: '1px solid #222',
          marginBottom: '16px',
        }}>
          {!showProjection && (
            <>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                style={{
                  padding: '10px 16px',
                  background: isPlaying ? '#fff' : 'transparent',
                  color: isPlaying ? '#000' : '#fff',
                  border: '1px solid #444',
                  fontSize: '11px',
                  fontWeight: 600,
                  letterSpacing: '1px',
                  cursor: 'pointer',
                }}
              >
                {isPlaying ? 'PAUSE' : 'PLAY'}
              </button>
              <button
                onClick={() => { setIsPlaying(false); setCurrentDate(startDate); }}
                style={{
                  padding: '10px 12px',
                  background: 'transparent',
                  color: '#666',
                  border: '1px solid #333',
                  fontSize: '11px',
                  cursor: 'pointer',
                }}
              >
                RESET
              </button>
              <div style={{ flex: 1, minWidth: '100px' }}>
                <input
                  type="range"
                  min="0"
                  max="364"
                  value={getDayOfYear(currentDate)}
                  onChange={(e) => {
                    const d = new Date(startDate);
                    d.setDate(d.getDate() + parseInt(e.target.value));
                    setCurrentDate(d);
                  }}
                  style={{ width: '100%', height: '2px', background: '#333', appearance: 'none', cursor: 'pointer' }}
                />
              </div>
            </>
          )}
          <button
            onClick={() => {
              setShowProjection(!showProjection);
              if (!showProjection) {
                setIsPlaying(false);
                setCurrentDate(endDate);
              }
            }}
            style={{
              padding: '10px 16px',
              background: showProjection ? '#ef4444' : 'transparent',
              color: showProjection ? '#fff' : '#ef4444',
              border: '1px solid #ef4444',
              fontSize: '11px',
              fontWeight: 600,
              letterSpacing: '1px',
              cursor: 'pointer',
              marginLeft: showProjection ? 0 : 'auto',
            }}
          >
            {showProjection ? '← BACK TO 2025' : 'PROJECT TO 2030 →'}
          </button>
        </div>

        {/* Standings */}
        {!showProjection && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '10px', color: '#666', letterSpacing: '1px', marginBottom: '12px' }}>
              STANDINGS
            </div>
            <div style={{ display: 'grid', gap: '1px', background: '#222' }}>
              {sortedCompanies.slice(0, 6).map(([company, score], i) => (
                <div key={company} style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '10px 12px',
                  background: '#000',
                  opacity: i === 0 ? 1 : 0.7,
                }}>
                  <div style={{ width: '20px', fontSize: '12px', fontWeight: i === 0 ? 600 : 400, color: i === 0 ? '#fff' : '#666' }}>
                    {i + 1}
                  </div>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: companies[company].color, marginRight: '10px' }} />
                  <div style={{ flex: 1, fontSize: '13px' }}>{companies[company].label}</div>
                  <div style={{ fontSize: '14px', fontVariantNumeric: 'tabular-nums', fontWeight: i === 0 ? 600 : 400 }}>{score}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Projection milestones */}
        {showProjection && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '10px', color: '#666', letterSpacing: '1px', marginBottom: '12px' }}>
              PROJECTED MILESTONES
            </div>
            <div style={{ display: 'grid', gap: '1px', background: '#222' }}>
              {projectionYears.map((year) => {
                const elo = getProjectedElo(year);
                const iq = eloToIQ(elo);
                return (
                  <div key={year} style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '12px',
                    background: '#000',
                  }}>
                    <div style={{ width: '50px', fontSize: '14px', fontWeight: 600 }}>{year}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '12px', color: '#888' }}>
                        {year === 2025 && 'Current frontier'}
                        {year === 2026 && 'Surpasses all documented human IQ'}
                        {year === 2027 && 'Beyond measurable human scale'}
                        {year === 2028 && 'Theoretical superintelligence threshold'}
                        {year === 2029 && 'Recursive self-improvement likely'}
                        {year === 2030 && 'Unknown capability ceiling'}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: '#ef4444' }}>IQ {iq}</div>
                      <div style={{ fontSize: '10px', color: '#666' }}>Elo {elo}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Model feed */}
        {!showProjection && (
          <div>
            <div style={{
              fontSize: '10px',
              color: '#666',
              letterSpacing: '1px',
              marginBottom: '12px',
              display: 'flex',
              justifyContent: 'space-between',
            }}>
              <span>DEPLOYMENT LOG</span>
              <span>{visibleModels.length} releases</span>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '1px',
              background: '#222',
              maxHeight: '280px',
              overflowY: 'auto',
            }}>
              {visibleModels.slice().reverse().map((m, i) => (
                <div key={`${m.name}-${i}`} style={{
                  background: '#000',
                  padding: '10px 12px',
                  borderLeft: `3px solid ${companies[m.company].color}`,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '4px' }}>
                    <div style={{ 
                      fontSize: '12px', 
                      fontWeight: 500,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      flex: 1,
                      marginRight: '8px',
                    }}>
                      {m.name}
                    </div>
                    <div style={{ fontSize: '11px', color: '#888', fontVariantNumeric: 'tabular-nums' }}>
                      {m.score}
                    </div>
                  </div>
                  <div style={{ fontSize: '10px', color: '#666', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{m.company}</span>
                    <span>{m.dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div style={{
          marginTop: '24px',
          padding: '12px',
          background: '#0a0a0a',
          fontSize: '10px',
          color: '#444',
          lineHeight: 1.5,
        }}>
          {showProjection 
            ? 'Projection assumes linear continuation of 2025 gains (+240 Elo/year). Actual trajectory may accelerate or plateau. IQ mapping is illustrative only.'
            : 'Elo from LMArena.ai. IQ mapping: 1200 Elo ≈ 100 IQ, +1 Elo ≈ +0.15 IQ. Verified Jan 2, 2026.'
          }
        </div>
      </div>

      <style>{`
        input[type="range"]::-webkit-slider-thumb {
          appearance: none;
          width: 14px;
          height: 14px;
          background: #fff;
          cursor: pointer;
          border-radius: 2px;
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #333; }
      `}</style>
    </div>
  );
}
