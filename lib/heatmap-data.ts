const SCHEMA_VERSION = 1;
const HEATMAP_DATA_KEY = 'keyboardHeatmapData';

export interface KeyStats {
  totalPress: number;
  errorPress: number;
}

export interface DailyHeatmap {
  date: string; // YYYY-MM-DD
  keyStats: { [key: string]: KeyStats };
}

export interface HeatmapData {
  schemaVersion: number;
  dailyRecords: DailyHeatmap[];
}

export const getHeatmapData = (): HeatmapData => {
  if (typeof window === 'undefined') {
    return { schemaVersion: SCHEMA_VERSION, dailyRecords: [] };
  }
  try {
    const data = localStorage.getItem(HEATMAP_DATA_KEY);
    if (data) {
      const parsed = JSON.parse(data) as HeatmapData;
      if (parsed.schemaVersion === SCHEMA_VERSION) {
        return parsed;
      }
    }
  } catch (error) {
    console.error('Error reading heatmap data from localStorage', error);
  }
  return { schemaVersion: SCHEMA_VERSION, dailyRecords: [] };
};

export const saveHeatmapData = (data: HeatmapData) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(HEATMAP_DATA_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving heatmap data to localStorage', error);
  }
};

export const recordKeyPress = (key: string, isError: boolean) => {
  if (key.length !== 1 || key === ' ') return; // 공백 및 특수키 제외 (단순화)
  
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const data = getHeatmapData();

  let todayRecord = data.dailyRecords.find(record => record.date === today);
  if (!todayRecord) {
    todayRecord = { date: today, keyStats: {} };
    data.dailyRecords.push(todayRecord);
  }

  if (!todayRecord.keyStats[key]) {
    todayRecord.keyStats[key] = { totalPress: 0, errorPress: 0 };
  }

  todayRecord.keyStats[key].totalPress++;
  if (isError) {
    todayRecord.keyStats[key].errorPress++;
  }

  saveHeatmapData(data);
};

// Helper to aggregate data for different time ranges
export const aggregateKeyStats = (records: DailyHeatmap[]): { [key: string]: KeyStats } => {
    const aggregated: { [key: string]: KeyStats } = {};
    for (const record of records) {
        for (const key in record.keyStats) {
            if (!aggregated[key]) {
                aggregated[key] = { totalPress: 0, errorPress: 0 };
            }
            aggregated[key].totalPress += record.keyStats[key].totalPress;
            aggregated[key].errorPress += record.keyStats[key].errorPress;
        }
    }
    return aggregated;
};