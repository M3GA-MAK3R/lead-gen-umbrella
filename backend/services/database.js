// Mock database service for development
export const initDatabase = async () => {
  console.log('Database initialized (development mode - no actual DB)');
  return true;
};

export const query = async (sql, params = []) => {
  console.log('Mock database query:', sql);
  return { rows: [] };
};
