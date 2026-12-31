export interface TypingMetrics {
  speed: number;
  consistency: number;
  pattern: string[];
}

// Accept timestamps only for analysis. Never return the keys or the text.
export async function analyzeTypingPattern(typingData: unknown): Promise<TypingMetrics> {
  if (!Array.isArray(typingData) || typingData.length > 10000) {
    throw new TypeError('Expected an array of up to 10,000 events');
  }
  let previous = 0;
  let mean = 0;
  let sumSquares = 0;
  let paused = false;
  for (const [index, event] of typingData.entries()) {
    const time = event?.timestamp;
    if (!Number.isSafeInteger(time) || time < previous) {
      throw new TypeError('Use nonnegative integer milliseconds in chronological order');
    }
    if (index > 0) {
      const gap = time - previous;
      const delta = gap - mean;
      mean += delta / index;
      sumSquares += delta * (gap - mean);
      if (gap >= 2000) paused = true;
    }
    previous = time;
  }
  if (mean === 0) return { speed: 0, consistency: 0, pattern: [] };

  const deviation = Math.sqrt(sumSquares / (typingData.length - 1));
  return {
    speed: Math.round(60000 / mean),
    consistency: Math.round(100 / (1 + deviation / mean)),
    pattern: paused ? ['pause-2s'] : [],
  };
}
