import React from 'react';
import { useDataContext } from '@/context/DataContext';

export const Controls: React.FC = () => {
  const {
    options,
    setMetric,
    setTimeWindow,
    togglePaused,
    toggleHighlight,
  } = useDataContext();

  const timeButtons: { label: string; ms: number }[] = [
    { label: '1m', ms: 60_000 },
    { label: '5m', ms: 5 * 60_000 },
    { label: '1h', ms: 60 * 60_000 },
  ];
  const metricOptions: { label: string; key: any }[] = [
    { label: 'CPU', key: 'cpuUsage' },
    { label: 'Memory', key: 'memoryUsage' },
    { label: 'Latency', key: 'networkLatency' },
    { label: 'Throughput', key: 'throughput' },
  ];

  return (
    <div className="flex flex-wrap items-center gap-4 mb-4">
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-400">Time Window:</span>
        {timeButtons.map((btn) => (
          <button
            key={btn.ms}
            onClick={() => setTimeWindow(btn.ms)}
            className={`px-3 py-1 rounded border text-sm ${
              options.timeWindow === btn.ms
                ? 'bg-blue-600 border-blue-500'
                : 'bg-gray-800 border-gray-700 hover:bg-gray-700'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-400">Metric:</span>
        <select
          value={options.metric}
          onChange={(e) => setMetric(e.target.value as any)}
          className="bg-gray-800 border border-gray-700 text-sm rounded px-2 py-1"
        >
          {metricOptions.map((opt) => (
            <option key={opt.key} value={opt.key}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      <button
        onClick={togglePaused}
        className={`px-3 py-1 rounded border text-sm ${
          options.paused ? 'bg-yellow-600 border-yellow-500' : 'bg-green-600 border-green-500'
        }`}
      >
        {options.paused ? 'Resume' : 'Pause'}
      </button>
      <button
        onClick={toggleHighlight}
        className={`px-3 py-1 rounded border text-sm ${
          options.highlightAnomalies
            ? 'bg-purple-600 border-purple-500'
            : 'bg-gray-800 border-gray-700 hover:bg-gray-700'
        }`}
      >
        {options.highlightAnomalies ? 'Hide Anomalies' : 'Highlight Anomalies'}
      </button>
    </div>
  );
};