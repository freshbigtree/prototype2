export interface SessionData {
  date: string; // YYYY-MM-DD
  wpm: number;
  accuracy: number;
  charCount: number;
  mode: 'practice' | 'sprint' | 'accuracy';
}

export interface StatsData {
  schemaVersion: number;
  sessions: SessionData[];
  bestScores: {
    sprint?: { wpm: number; accuracy: number };
    accuracy?: { wpm: number; accuracy: number };
  };
}

const STATS_STORAGE_KEY = 'typing-stats';
const SCHEMA_VERSION = 1;

export function getStatsData(): StatsData {
  try {
    const rawData = localStorage.getItem(STATS_STORAGE_KEY);
    if (!rawData) {
      return {
        schemaVersion: SCHEMA_VERSION,
        sessions: [],
        bestScores: {},
      };
    }
    const data = JSON.parse(rawData) as StatsData;
    if (data.schemaVersion !== SCHEMA_VERSION) {
      // 간단한 마이그레이션 로직 (지금은 초기화)
      return {
        schemaVersion: SCHEMA_VERSION,
        sessions: [],
        bestScores: {},
      };
    }
    return data;
  } catch (error) {
    console.error("통계 데이터를 불러오는 중 오류 발생:", error);
    return {
      schemaVersion: SCHEMA_VERSION,
      sessions: [],
      bestScores: {},
    };
  }
}

export function saveSessionData(session: Omit<SessionData, 'date'>) {
  const stats = getStatsData();
  const today = new Date().toISOString().split('T')[0];

  const newSession: SessionData = {
    ...session,
    date: today,
  };

  stats.sessions.push(newSession);

  // 최고 기록 업데이트
  if (session.mode === 'sprint' || session.mode === 'accuracy') {
    const currentBest = stats.bestScores[session.mode];
    if (!currentBest || session.wpm > currentBest.wpm) {
      stats.bestScores[session.mode] = { wpm: session.wpm, accuracy: session.accuracy };
    }
  }

  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch (error) {
    console.error("통계 데이터를 저장하는 중 오류 발생:", error);
  }
}

export function clearStatsData() {
  try {
    localStorage.removeItem(STATS_STORAGE_KEY);
  } catch (error) {
    console.error("통계 데이터를 삭제하는 중 오류 발생:", error);
  }
}
