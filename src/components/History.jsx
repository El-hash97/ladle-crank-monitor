import React, { useState, useEffect } from 'react';
import { Clock, Calendar, Users, TrendingUp, Filter } from 'lucide-react';
import { getEntries } from '../utils/dataManager';
import './History.css';

const History = () => {
  const [entries, setEntries] = useState([]);
  const [filteredEntries, setFilteredEntries] = useState([]);
  const [filters, setFilters] = useState({
    shift: 'All',
    team: 'All',
    status: 'All'
  });
  
  useEffect(() => {
    loadEntries();
    
    // Refresh every 5 seconds
    const interval = setInterval(loadEntries, 5000);
    return () => clearInterval(interval);
  }, []);
  
  useEffect(() => {
    applyFilters();
  }, [entries, filters]);
  
  const loadEntries = async () => {
    const data = await getEntries();
    setEntries([...data].reverse()); // Show newest first
  };
  
  const applyFilters = () => {
    let filtered = [...entries];
    
    if (filters.shift !== 'All') {
      filtered = filtered.filter(entry => entry.shift === filters.shift);
    }
    
    if (filters.team !== 'All') {
      filtered = filtered.filter(entry => entry.team === filters.team);
    }
    
    if (filters.status !== 'All') {
      filtered = filtered.filter(entry => entry.status === filters.status);
    }
    
    setFilteredEntries(filtered);
  };
  
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Normal':
        return 'badge-success';
      case 'Needs Repair':
        return 'badge-danger';
      case 'Post-Repair':
        return 'badge-warning';
      default:
        return 'badge-success';
    }
  };
  
  const getTeamBadgeClass = (team) => {
    return team === 'Red' ? 'badge-red' : 'badge-white';
  };
  
  return (
    <div className="history-page animate-fade-in">
      <div className="page-header">
        <h2 className="page-title">History Log</h2>
        <p className="page-subtitle">Complete record of all shift activities</p>
      </div>
      
      {/* Filters */}
      <div className="filters-card card">
        <div className="filters-header">
          <Filter size={20} />
          <h3>Filters</h3>
        </div>
        <div className="filters-grid">
          <div className="filter-group">
            <label className="filter-label">Shift</label>
            <select
              name="shift"
              value={filters.shift}
              onChange={handleFilterChange}
              className="form-select"
            >
              <option value="All">All Shifts</option>
              <option value="Day">Day</option>
              <option value="Night">Night</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label className="filter-label">Team</label>
            <select
              name="team"
              value={filters.team}
              onChange={handleFilterChange}
              className="form-select"
            >
              <option value="All">All Teams</option>
              <option value="Red">Red</option>
              <option value="White">White</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label className="filter-label">Status</label>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="form-select"
            >
              <option value="All">All Status</option>
              <option value="Normal">Normal</option>
              <option value="Needs Repair">Needs Repair</option>
              <option value="Post-Repair">Post-Repair</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* History Table */}
      <div className="table-card card">
        {filteredEntries.length === 0 ? (
          <div className="empty-state">
            <Clock size={48} className="empty-icon" />
            <h3>No Entries Found</h3>
            <p>
              {entries.length === 0 
                ? 'No data has been recorded yet. Start by adding entries in the Input Data page.'
                : 'No entries match your current filters.'}
            </p>
          </div>
        ) : (
          <>
            <div className="table-header">
              <h3>Total Entries: {filteredEntries.length}</h3>
            </div>
            <div className="table-responsive">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>
                      <Calendar size={16} />
                      Date
                    </th>
                    <th>
                      <Clock size={16} />
                      Time
                    </th>
                    <th>Shift</th>
                    <th>
                      <Users size={16} />
                      Team
                    </th>
                    <th>Shots</th>
                    <th>
                      <TrendingUp size={16} />
                      Accumulation
                    </th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEntries.map((entry) => (
                    <tr key={entry.id} className="table-row">
                      <td>{entry.dateFormatted}</td>
                      <td>{entry.timeFormatted}</td>
                      <td>
                        <span className="shift-badge">{entry.shift}</span>
                      </td>
                      <td>
                        <span className={`badge ${getTeamBadgeClass(entry.team)}`}>
                          {entry.team}
                        </span>
                      </td>
                      <td className="shots-cell">{entry.shots}</td>
                      <td className={`accumulation-cell ${entry.accumulation > 10 ? 'over-limit' : ''}`}>
                        {entry.accumulation}
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(entry.status)}`}>
                          {entry.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default History;
