# NeuroSense AI

A typing rhythm prototype. The analysis service measures the gaps between events without needing the text someone typed. The interface is a separate demo. These measurements have no clinical interpretation.

## Try the calculation

From the repository root with Node.js 24, run `node --test backend/metrics.test.mjs backend/rhythm.test.mjs`. The tests use only Node built-ins.

Run the [offline CLI](backend/rhythm.mjs) from Bash or PowerShell with a synthetic sample. It reads up to 512 KiB of JSON from standard input and writes one line of metrics. No server or package installation is needed.

```sh
echo '{"typingData":[{"timestamp":0},{"timestamp":1000},{"timestamp":3000}]}' | node backend/rhythm.mjs
# {"speed":40,"consistency":75,"pattern":["pause-2s"]}
```

The [Express route](backend/src/routes/analyzeRoutes.ts) accepts `POST /api/analyze` with a JSON body such as

```json
{"typingData":[{"timestamp":100},{"timestamp":300},{"timestamp":500}]}
```

Two gaps of 200 ms give 300 events per minute, 100% consistency and an empty pattern list.

| Field | Meaning |
| --- | --- |
| speed | Events per minute, rounded from 60,000 divided by the mean gap in milliseconds |
| consistency | 100 divided by one plus the population standard deviation of gaps divided by their mean, rounded to an integer |
| pattern | Includes `pause-2s` once if any gap lasts at least two seconds |

Send up to 10,000 timestamps in nondecreasing order as nonnegative safe integers. The server's JSON body size limit also applies. Zero elapsed time yields zero for both metrics. A single gap always has zero variation, so interpret short sessions cautiously.

## Project map

- [Input screen](components/TypingInputScreen.tsx) and [results screen](components/AnalysisResultsScreen.tsx)
- [Metric implementation](backend/src/services/analysisService.ts) and [tests](backend/metrics.test.mjs)

The full React and Express applications still need dependency manifests and end-to-end wiring. The standalone test command covers the calculation only.
