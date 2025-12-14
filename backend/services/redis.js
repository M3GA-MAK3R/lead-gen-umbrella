// Mock Redis service for development
export const initRedis = async () => {
  console.log('Redis initialized (development mode - no actual Redis)');
  return true;
};

export const redisClient = {
  connect: () => Promise.resolve(),
  disconnect: () => Promise.resolve(),
  set: () => Promise.resolve(),
  get: () => Promise.resolve(null),
};

export const getRedisClient = () => redisClient;
