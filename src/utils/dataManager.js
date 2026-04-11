// Data Manager for Ladle Usage Tracking - LocalStorage Version
// Handles localStorage operations and business logic

// Storage Keys
const STORAGE_KEY_ENTRIES = 'ladle_usage_entries';
const STORAGE_KEY_RELINING = 'ladle_relining_history';

// Tonnage constants
const TONNAGE_PER_SHOT = 1300; // kg per shot
const MAX_TONNAGE = 600000; // kg max before relining needed

// Helper to generate UUID
const generateId = () => {
  return typeof crypto !== 'undefined' && crypto.randomUUID 
    ? crypto.randomUUID() 
    : Math.random().toString(36).substring(2) + Date.now().toString(36);
};

// Local storage helpers
const getLocalEntries = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_ENTRIES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return [];
  }
};

const saveLocalEntries = (entries) => {
  try {
    localStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(entries));
  } catch (error) {
    console.error('Error writing to localStorage:', error);
  }
};

const getLocalRelining = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_RELINING);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading relining history from localStorage:', error);
    return [];
  }
};

const saveLocalRelining = (history) => {
  try {
    localStorage.setItem(STORAGE_KEY_RELINING, JSON.stringify(history));
  } catch (error) {
    console.error('Error writing relining history to localStorage:', error);
  }
};

/**
 * Get all entries from LocalStorage
 * @returns {Promise<Array>} Array of usage entries
 */
export const getEntries = async () => {
  // Simulating async behavior internally
  const entries = getLocalEntries();
  return entries.map(entry => ({
    ...entry,
    dateFormatted: entry.date_formatted,
    timeFormatted: entry.time_formatted,
    isRepair: entry.is_repair
  }));
};

/**
 * Get current accumulation value
 * @returns {Promise<number>} Current cumulative shots
 */
export const getCurrentAccumulation = async () => {
  const entries = getLocalEntries();
  if (entries.length === 0) return 0;
  
  const lastEntry = entries[entries.length - 1];
  return lastEntry.accumulation;
};

/**
 * Check if last entry was a repair
 * @returns {Promise<boolean>} True if last entry had repair
 */
export const wasLastEntryRepair = async () => {
  const entries = getLocalEntries();
  if (entries.length === 0) return false;
  
  return entries[entries.length - 1].is_repair;
};

/**
 * Add a new entry
 * @param {string} shift - "Day" or "Night"
 * @param {string} team - "Red" or "White"
 * @param {number} shots - Number of shots in this shift
 * @param {boolean} isRepair - Whether repair was done after this shift
 * @returns {Promise<Object>} The newly created entry
 */
export const addEntry = async (shift, team, shots, isRepair = false) => {
  const currentDate = new Date();
  
  // Get last accumulation
  const lastRepair = await wasLastEntryRepair();
  const previousAccumulation = lastRepair ? 0 : await getCurrentAccumulation();
  const newAccumulation = previousAccumulation + shots;
  
  // Determine status
  let status;
  if (isRepair) {
    status = 'Post-Repair';
  } else if (newAccumulation > 10) {
    status = 'Needs Repair';
  } else {
    status = 'Normal';
  }
  
  const newEntry = {
    id: generateId(),
    created_at: new Date().toISOString(),
    date_formatted: currentDate.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }),
    time_formatted: currentDate.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    }),
    shift,
    team,
    shots,
    accumulation: newAccumulation,
    is_repair: isRepair,
    status
  };
  
  const entries = getLocalEntries();
  entries.push(newEntry);
  saveLocalEntries(entries);
  
  return {
    ...newEntry,
    dateFormatted: newEntry.date_formatted,
    timeFormatted: newEntry.time_formatted,
    isRepair: newEntry.is_repair
  };
};

/**
 * Delete the last entry
 * @returns {Promise<boolean>} True if deletion was successful
 */
export const deleteLastEntry = async () => {
  const entries = getLocalEntries();
  if (entries.length === 0) return false;
  
  entries.pop(); // Remove the last entry
  saveLocalEntries(entries);
  return true;
};

/**
 * Get entries for chart visualization
 * @returns {Promise<Array>} Formatted entries for charts
 */
export const getChartData = async () => {
  const entries = getLocalEntries();
  
  return entries.map((entry) => ({
    id: entry.id,
    date: entry.date_formatted,
    time: entry.time_formatted,
    shift: entry.shift,
    team: entry.team,
    shots: entry.shots,
    accumulation: entry.accumulation,
    isRepair: entry.is_repair,
    shiftValue: entry.shots,
    teamColor: entry.team === 'Red' ? '#E60012' : '#F3F4F6'
  }));
};

/**
 * Get tonnage data calculated from total accumulated shots
 * @returns {Promise<Object>} Tonnage info
 */
export const getTonnageData = async () => {
  const entries = getLocalEntries();
  
  const totalShots = entries.reduce((sum, entry) => sum + entry.shots, 0);
  const currentTonnage = totalShots * TONNAGE_PER_SHOT;
  const percentage = Math.min((currentTonnage / MAX_TONNAGE) * 100, 100);
  const needsRelining = currentTonnage >= MAX_TONNAGE;
  const remainingTonnage = Math.max(MAX_TONNAGE - currentTonnage, 0);
  const remainingShots = Math.ceil(remainingTonnage / TONNAGE_PER_SHOT);

  return {
    currentTonnage,
    maxTonnage: MAX_TONNAGE,
    percentage,
    needsRelining,
    remainingTonnage,
    remainingShots,
    totalShots,
    tonnagePerShot: TONNAGE_PER_SHOT
  };
};

/**
 * Perform relining - clears all entries and records relining event
 * @returns {Promise<Object>} Relining record
 */
export const performRelining = async () => {
  const tonnageData = await getTonnageData();
  const currentDate = new Date();

  // Record relining event
  const reliningRecord = {
    id: generateId(),
    created_at: new Date().toISOString(),
    date_formatted: currentDate.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }),
    time_formatted: currentDate.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    }),
    tonnage_at_relining: tonnageData.currentTonnage,
    total_shots_at_relining: tonnageData.totalShots
  };

  const history = getLocalRelining();
  history.push(reliningRecord);
  saveLocalRelining(history);

  // Clear all entries
  saveLocalEntries([]);

  return reliningRecord;
};

/**
 * Get relining history
 * @returns {Promise<Array>} Array of relining records
 */
export const getReliningHistory = async () => {
  const history = getLocalRelining();
  // Sort by created_at descending
  return history.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
};

/**
 * Get statistics
 * @returns {Promise<Object>} Statistics object
 */
export const getStatistics = async () => {
  const entries = getLocalEntries();
  const tonnage = await getTonnageData();
  const reliningHistory = getLocalRelining();

  if (entries.length === 0) {
    return {
      totalShifts: 0,
      totalShots: 0,
      currentAccumulation: 0,
      repairCount: 0,
      reliningCount: reliningHistory.length,
      lastShift: null,
      lastTeam: null,
      lastUpdate: null,
      tonnage
    };
  }

  const totalShots = entries.reduce((sum, entry) => sum + entry.shots, 0);
  const repairCount = entries.filter(entry => entry.is_repair).length;
  const lastEntry = entries[entries.length - 1];

  return {
    totalShifts: entries.length,
    totalShots,
    currentAccumulation: lastEntry.accumulation,
    repairCount,
    reliningCount: reliningHistory.length,
    lastShift: lastEntry.shift,
    lastTeam: lastEntry.team,
    lastUpdate: lastEntry.date_formatted + ' ' + lastEntry.time_formatted,
    tonnage
  };
};
