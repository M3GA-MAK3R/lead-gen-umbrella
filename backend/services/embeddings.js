// Mock embeddings service for development
export const calculateEmbedding = async (text) => {
  // Return a simple mock embedding vector
  const words = text.toLowerCase().split(' ');
  const embedding = new Array(384).fill(0);
  
  // Simple hash-based embedding simulation
  for (let i = 0; i < words.length; i++) {
    const hash = words[i].split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    embedding[i % 384] += Math.abs(hash) / 1000000;
  }
  
  return embedding;
};
