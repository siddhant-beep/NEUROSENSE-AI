import { analyzeTypingPattern } from './src/services/analysisService.ts';

// Use the same payload as POST /api/analyze. Never print input on failure.
let input = '';
process.stdin.setEncoding('utf8');
try {
  for await (const chunk of process.stdin) {
    input += chunk;
    if (Buffer.byteLength(input) > 512 * 1024) throw new RangeError();
  }
  const { typingData } = JSON.parse(input);
  console.log(JSON.stringify(await analyzeTypingPattern(typingData)));
} catch {
  console.error('Expected JSON up to 512 KiB with typingData containing up to 10,000 ordered timestamp events in milliseconds.');
  process.exitCode = 1;
}
