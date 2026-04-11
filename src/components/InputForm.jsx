import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Trash2, AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';
import { addEntry, deleteLastEntry, getCurrentAccumulation, wasLastEntryRepair } from '../utils/dataManager';
import './InputForm.css';

const InputForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    shift: 'Day',
    team: 'Red',
    shots: '',
    isRepair: false
  });
  const [currentAccumulation, setCurrentAccumulation] = useState(0);
  const [previewAccumulation, setPreviewAccumulation] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  
  useEffect(() => {
    loadCurrentAccumulation();
  }, []);
  
  useEffect(() => {
    calculatePreview();
  }, [formData.shots, currentAccumulation]);
  
  const loadCurrentAccumulation = async () => {
    const current = await getCurrentAccumulation();
    setCurrentAccumulation(current);
  };
  
  const calculatePreview = async () => {
    const shots = parseInt(formData.shots) || 0;
    const lastRepair = await wasLastEntryRepair();
    if (lastRepair) {
      setPreviewAccumulation(shots);
    } else {
      setPreviewAccumulation(currentAccumulation + shots);
    }
  };
  
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const shots = parseInt(formData.shots);
    if (isNaN(shots) || shots <= 0) {
      alert('Please enter a valid number of shots');
      return;
    }
    
    await addEntry(formData.shift, formData.team, shots, formData.isRepair);
    
    // Show success message
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
    
    // Reset form
    setFormData({
      shift: 'Day',
      team: 'Red',
      shots: '',
      isRepair: false
    });
    
    // Reload accumulation
    loadCurrentAccumulation();
  };
  
  const handleDeleteLast = async () => {
    if (window.confirm('Are you sure you want to delete the last entry?')) {
      const success = await deleteLastEntry();
      if (success) {
        alert('Last entry deleted successfully');
        loadCurrentAccumulation();
      } else {
        alert('No entries to delete');
      }
    }
  };
  
  const willExceedLimit = previewAccumulation > 10;
  
  return (
    <div className="input-form-page animate-fade-in">
      <div className="page-header">
        <h2 className="page-title">Input Data</h2>
        <p className="page-subtitle">Record shift production data</p>
      </div>
      
      <div className="form-layout">
        {/* Current Status Card */}
        <div className="status-card card">
          <h3 className="status-title">Current Status</h3>
          <div className="status-content">
            <div className="status-item">
              <TrendingUp size={20} className="status-icon" />
              <div>
                <p className="status-label">Current Accumulation</p>
                <p className="status-value">{currentAccumulation} shots</p>
              </div>
            </div>
            
            {currentAccumulation === 0 && (
              <div className="status-alert status-alert-success">
                <CheckCircle2 size={16} />
                <span>Ready for new cycle or last entry was repaired. Next entry will start from 0.</span>
              </div>
            )}
            
            {previewAccumulation > 0 && formData.shots && (
              <div className={`status-alert ${willExceedLimit ? 'status-alert-danger' : 'status-alert-info'}`}>
                <AlertCircle size={16} />
                <span>
                  After this entry: <strong>{previewAccumulation} shots</strong>
                  {willExceedLimit && ' - Exceeds threshold!'}
                </span>
              </div>
            )}
          </div>
        </div>
        
        {/* Input Form Card */}
        <div className="form-card card">
          <h3 className="form-title">Add New Entry</h3>
          
          {showSuccess && (
            <div className="success-message animate-slide-in">
              <CheckCircle2 size={20} />
              <span>Entry added successfully!</span>
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="shift">Shift</label>
                <select
                  id="shift"
                  name="shift"
                  value={formData.shift}
                  onChange={handleChange}
                  className="form-select"
                  required
                >
                  <option value="Day">Day</option>
                  <option value="Night">Night</option>
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label" htmlFor="team">Team</label>
                <select
                  id="team"
                  name="team"
                  value={formData.team}
                  onChange={handleChange}
                  className="form-select"
                  required
                >
                  <option value="Red">Red</option>
                  <option value="White">White</option>
                </select>
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label" htmlFor="shots">Number of Shots</label>
              <input
                type="number"
                id="shots"
                name="shots"
                value={formData.shots}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter number of shots"
                min="1"
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-checkbox">
                <input
                  type="checkbox"
                  name="isRepair"
                  checked={formData.isRepair}
                  onChange={handleChange}
                />
                <span>Repair performed after this shift</span>
              </label>
              <p className="form-help">Check this if the ladle was repaired after this shift. Next entry will start from 0.</p>
            </div>
            
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                <Save size={18} />
                Save Entry
              </button>
              <button type="button" onClick={handleDeleteLast} className="btn btn-secondary">
                <Trash2 size={18} />
                Delete Last Entry
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InputForm;
