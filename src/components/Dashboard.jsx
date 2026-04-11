import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { TrendingUp, AlertTriangle, CheckCircle, Wrench, Weight, RotateCcw } from 'lucide-react';
import { getChartData, getStatistics, getTonnageData, performRelining } from '../utils/dataManager';
import './Dashboard.css';

const formatTonnage = (kg) => {
  if (kg >= 1000) {
    return (kg / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' ton';
  }
  return kg.toLocaleString('id-ID') + ' kg';
};

const Dashboard = () => {
  const [chartData, setChartData] = useState([]);
  const [stats, setStats] = useState({});
  const [tonnage, setTonnage] = useState({});
  const [showReliningModal, setShowReliningModal] = useState(false);
  
  useEffect(() => {
    loadData();
    
    // Refresh data every 5 seconds in case of updates from other tabs
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);
  
  const loadData = async () => {
    const [cData, sData, tData] = await Promise.all([
      getChartData(),
      getStatistics(),
      getTonnageData()
    ]);
    setChartData(cData);
    setStats(sData);
    setTonnage(tData);
  };
  
  const handleRelining = async () => {
    await performRelining();
    setShowReliningModal(false);
    loadData();
  };
  
  const currentAccumulation = stats.currentAccumulation || 0;
  const isOverLimit = currentAccumulation > 10;
  const needsRepair = currentAccumulation >= 10;
  
  // Tonnage calculations
  const currentTonnage = tonnage.currentTonnage || 0;
  const maxTonnage = tonnage.maxTonnage || 600000;
  const tonnagePercentage = tonnage.percentage || 0;
  const needsRelining = tonnage.needsRelining || false;
  
  // Color based on tonnage percentage
  const getTonnageColor = (pct) => {
    if (pct >= 90) return '#EF4444';
    if (pct >= 70) return '#F59E0B';
    return '#10B981';
  };
  const tonnageColor = getTonnageColor(tonnagePercentage);
  
  // SVG Arc gauge calculations
  const arcRadius = 80;
  const arcStroke = 12;
  const arcCenter = 100;
  const arcStartAngle = 135;
  const arcEndAngle = 405;
  const arcRange = arcEndAngle - arcStartAngle;
  const currentAngle = arcStartAngle + (arcRange * Math.min(tonnagePercentage, 100) / 100);
  
  const polarToCartesian = (cx, cy, r, angleDeg) => {
    const angleRad = (angleDeg - 90) * Math.PI / 180;
    return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) };
  };
  
  const describeArc = (cx, cy, r, startAngle, endAngle) => {
    const start = polarToCartesian(cx, cy, r, endAngle);
    const end = polarToCartesian(cx, cy, r, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
  };
  
  return (
    <div className="dashboard animate-fade-in">
      <div className="dashboard-header">
        <h2 className="page-title">Dashboard Monitoring</h2>
        <p className="page-subtitle">Real-time ladle crankshaft usage tracking</p>
      </div>
      
      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card card">
          <div className="stat-icon stat-icon-primary">
            <TrendingUp size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Current Accumulation</p>
            <h3 className={`stat-value ${isOverLimit ? 'stat-danger' : ''}`}>
              {currentAccumulation} <span className="stat-unit">shots</span>
            </h3>
          </div>
        </div>
        
        <div className="stat-card card">
          <div className="stat-icon stat-icon-success">
            <CheckCircle size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Total Shifts</p>
            <h3 className="stat-value">{stats.totalShifts || 0}</h3>
          </div>
        </div>
        
        <div className="stat-card card">
          <div className="stat-icon stat-icon-warning">
            <Wrench size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Repairs Done</p>
            <h3 className="stat-value">{stats.repairCount || 0}</h3>
          </div>
        </div>
        
        <div className="stat-card card">
          <div className="stat-icon stat-icon-info">
            <AlertTriangle size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Status</p>
            <h3 className="stat-value">
              {needsRepair ? (
                <span className="badge badge-danger">Needs Repair</span>
              ) : (
                <span className="badge badge-success">Normal</span>
              )}
            </h3>
          </div>
        </div>
      </div>
      
      {/* Tonnage Monitoring Card */}
      <div className="tonnage-card card animate-slide-in">
        <div className="tonnage-header">
          <div className="tonnage-title-row">
            <div className="tonnage-icon-wrapper">
              <Weight size={24} />
            </div>
            <div>
              <h3 className="tonnage-title">Tonnage Monitoring</h3>
              <p className="tonnage-subtitle">Ladle lifecycle tracking — max {formatTonnage(maxTonnage)}</p>
            </div>
          </div>
          {needsRelining && (
            <button
              className="relining-btn relining-btn-danger"
              onClick={() => setShowReliningModal(true)}
            >
              <RotateCcw size={18} />
              Relining Sekarang
            </button>
          )}
        </div>
        
        <div className="tonnage-body">
          {/* Arc Gauge */}
          <div className="tonnage-gauge-wrapper">
            <svg viewBox="0 0 200 200" className="tonnage-gauge-svg">
              {/* Background arc */}
              <path
                d={describeArc(arcCenter, arcCenter, arcRadius, arcStartAngle, arcEndAngle)}
                fill="none"
                stroke="var(--border-color)"
                strokeWidth={arcStroke}
                strokeLinecap="round"
              />
              {/* Progress arc */}
              {tonnagePercentage > 0 && (
                <path
                  d={describeArc(arcCenter, arcCenter, arcRadius, arcStartAngle, currentAngle)}
                  fill="none"
                  stroke={tonnageColor}
                  strokeWidth={arcStroke}
                  strokeLinecap="round"
                  className="tonnage-arc-progress"
                />
              )}
              {/* Center text */}
              <text x={arcCenter} y={arcCenter - 8} textAnchor="middle" className="tonnage-gauge-value">
                {tonnagePercentage.toFixed(1)}%
              </text>
              <text x={arcCenter} y={arcCenter + 14} textAnchor="middle" className="tonnage-gauge-label">
                {formatTonnage(currentTonnage)}
              </text>
            </svg>
          </div>
          
          {/* Tonnage Details */}
          <div className="tonnage-details">
            <div className="tonnage-progress-section">
              <div className="tonnage-progress-header">
                <span>Progress Tonase</span>
                <span style={{ color: tonnageColor, fontWeight: 700 }}>
                  {formatTonnage(currentTonnage)} / {formatTonnage(maxTonnage)}
                </span>
              </div>
              <div className="tonnage-progress-bar">
                <div
                  className="tonnage-progress-fill"
                  style={{
                    width: `${Math.min(tonnagePercentage, 100)}%`,
                    backgroundColor: tonnageColor
                  }}
                />
              </div>
            </div>
            
            <div className="tonnage-info-grid">
              <div className="tonnage-info-item">
                <span className="tonnage-info-label">Total Shots</span>
                <span className="tonnage-info-value">{(tonnage.totalShots || 0).toLocaleString('id-ID')}</span>
              </div>
              <div className="tonnage-info-item">
                <span className="tonnage-info-label">Per Shot</span>
                <span className="tonnage-info-value">{formatTonnage(tonnage.tonnagePerShot || 1300)}</span>
              </div>
              <div className="tonnage-info-item">
                <span className="tonnage-info-label">Sisa Tonase</span>
                <span className="tonnage-info-value" style={{ color: tonnageColor }}>
                  {formatTonnage(tonnage.remainingTonnage || 0)}
                </span>
              </div>
              <div className="tonnage-info-item">
                <span className="tonnage-info-label">Sisa Shots</span>
                <span className="tonnage-info-value" style={{ color: tonnageColor }}>
                  {(tonnage.remainingShots || 0).toLocaleString('id-ID')} shots
                </span>
              </div>
            </div>
            
            {!needsRelining && (
              <button
                className="relining-btn relining-btn-secondary"
                onClick={() => setShowReliningModal(true)}
              >
                <RotateCcw size={16} />
                Relining Manual
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Tonnage Alert Banner */}
      {needsRelining && (
        <div className="alert alert-danger animate-slide-in">
          <AlertTriangle size={20} />
          <div>
            <strong>Batas Tonase Tercapai!</strong>
            <p>Tonase saat ini ({formatTonnage(currentTonnage)}) telah melebihi batas maksimum {formatTonnage(maxTonnage)}. Ladle harus segera di-relining.</p>
          </div>
        </div>
      )}
      
      {/* Shot Limit Alert Banner */}
      {isOverLimit && (
        <div className="alert alert-danger animate-slide-in">
          <AlertTriangle size={20} />
          <div>
            <strong>Limit Exceeded!</strong>
            <p>Current accumulation ({currentAccumulation} shots) has exceeded the 10-shot threshold. Please schedule repair.</p>
          </div>
        </div>
      )}
      
      {chartData.length === 0 ? (
        <div className="empty-state card">
          <TrendingUp size={48} className="empty-icon" />
          <h3>No Data Yet</h3>
          <p>Start by adding your first shift data in the Input Data page.</p>
        </div>
      ) : (
        <>
          {/* Cumulative Line Chart */}
          <div className="chart-container card">
            <div className="chart-header">
              <h3 className="chart-title">Cumulative Usage Chart</h3>
              <p className="chart-subtitle">Tracking total shots with 10-shot threshold</p>
            </div>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis 
                  dataKey="date" 
                  stroke="#6B7280"
                  style={{ fontSize: '0.875rem' }}
                />
                <YAxis 
                  domain={[0, 13]} 
                  ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]}
                  stroke="#6B7280"
                  style={{ fontSize: '0.875rem' }}
                  label={{ value: 'Shots', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '0.5rem',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div style={{
                          backgroundColor: 'var(--bg-card)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '0.5rem',
                          padding: '12px',
                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                        }}>
                          <p style={{ margin: 0, fontWeight: 'bold', marginBottom: '4px', color: 'var(--text-primary)' }}>
                            {data.date} - {data.time}
                          </p>
                          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                            {data.shift} Shift - {data.team} Team
                          </p>
                          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '4px' }}>
                            Shots this shift: {data.shots}
                          </p>
                          <p style={{ margin: 0, fontWeight: 'bold', color: 'var(--color-primary)', marginTop: '4px' }}>
                            Cumulative: {data.accumulation} shots
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="line"
                />
                <ReferenceLine 
                  y={10} 
                  stroke="#E60012" 
                  strokeDasharray="5 5" 
                  strokeWidth={2}
                  label={{ value: 'Threshold (10)', position: 'right', fill: '#E60012', fontSize: 12 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="accumulation" 
                  stroke="#E60012" 
                  strokeWidth={3}
                  dot={{ fill: '#E60012', r: 5 }}
                  activeDot={{ r: 7 }}
                  name="Cumulative Shots"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          
          {/* Shift Volume Bar Chart */}
          <div className="chart-container card">
            <div className="chart-header">
              <h3 className="chart-title">Shift Volume by Team</h3>
              <p className="chart-subtitle">Daily production breakdown by Red and White teams</p>
            </div>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart 
                data={chartData} 
                margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                barSize={40}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis 
                  dataKey="date" 
                  stroke="#6B7280"
                  style={{ fontSize: '0.875rem' }}
                />
                <YAxis 
                  domain={[0, 7]}
                  ticks={[0, 1, 2, 3, 4, 5, 6, 7]}
                  stroke="#6B7280"
                  style={{ fontSize: '0.875rem' }}
                  label={{ value: 'Shots per Shift', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '0.5rem',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div style={{
                          backgroundColor: 'var(--bg-card)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '0.5rem',
                          padding: '12px',
                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                        }}>
                          <p style={{ margin: 0, fontWeight: 'bold', marginBottom: '4px', color: 'var(--text-primary)' }}>
                            {data.date} - {data.time}
                          </p>
                          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                            {data.shift} Shift - {data.team} Team
                          </p>
                          <p style={{ margin: 0, fontWeight: 'bold', color: 'var(--color-primary)', marginTop: '4px' }}>
                            {data.shots} shots
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend content={() => null} />
                <Bar 
                  dataKey="shots" 
                  fill="#E60012"
                  radius={[8, 8, 0, 0]}
                  shape={(props) => {
                    const { x, y, width, height, payload } = props;
                    const fill = payload.team === 'Red' ? '#E60012' : '#D1D5DB';
                    return (
                      <rect
                        x={x}
                        y={y}
                        width={width}
                        height={height}
                        fill={fill}
                        rx={8}
                        ry={8}
                      />
                    );
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
      
      {stats.lastUpdate && (
        <div className="last-update">
          <p>Last updated: {stats.lastUpdate}</p>
        </div>
      )}
      
      {/* Relining Confirmation Modal */}
      {showReliningModal && (
        <div className="modal-overlay" onClick={() => setShowReliningModal(false)}>
          <div className="modal-content animate-slide-in" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon-wrapper">
              <RotateCcw size={32} />
            </div>
            <h3 className="modal-title">Konfirmasi Relining</h3>
            <p className="modal-description">
              Apakah Anda yakin ingin melakukan relining? Semua data tonase akan di-reset ke 0 dan data shift akan dihapus.
            </p>
            <div className="modal-info">
              <p>Tonase saat ini: <strong>{formatTonnage(currentTonnage)}</strong></p>
              <p>Total shots: <strong>{(tonnage.totalShots || 0).toLocaleString('id-ID')}</strong></p>
            </div>
            <div className="modal-actions">
              <button
                className="modal-btn modal-btn-cancel"
                onClick={() => setShowReliningModal(false)}
              >
                Batal
              </button>
              <button
                className="modal-btn modal-btn-confirm"
                onClick={handleRelining}
              >
                <RotateCcw size={16} />
                Ya, Relining
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
