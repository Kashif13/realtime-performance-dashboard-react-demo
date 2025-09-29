import React from 'react';
import { useDataContext } from '@/context/DataContext';

const thresholds = {
  cpuUsage: 80,
  memoryUsage: 16000,
  networkLatency: 150,
  throughput: 80,
};

export const StatsCards: React.FC = () => {
  const { latest, options } = useDataContext();
  if (!latest) return null;

  const cards = [
    {
      label: 'CPU Usage',
      value: `${latest.cpuUsage.toFixed(1)}%`,
      metricKey: 'cpuUsage' as const,
    },
    {
      label: 'Memory',
      value: `${(latest.memoryUsage / 1024).toFixed(1)} GB`,
      metricKey: 'memoryUsage' as const,
    },
    {
      label: 'Latency',
      value: `${latest.networkLatency.toFixed(0)} ms`,
      metricKey: 'networkLatency' as const,
    },
    {
      label: 'Throughput',
      value: `${latest.throughput.toFixed(1)} Mbps`,
      metricKey: 'throughput' as const,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
      {cards.map(({ label, value, metricKey }) => {
        const isHigh = latest[metricKey] > thresholds[metricKey];
        const highlight = options.highlightAnomalies && isHigh;
        const bgClass = highlight ? 'bg-red-700' : 'bg-gray-800';
        const borderClass = highlight ? 'border-red-400' : 'border-gray-700';
        return (
          <div
            key={metricKey}
            className={`p-4 rounded-lg border ${bgClass} ${borderClass}`}
          >
            <div className="text-sm text-gray-400">{label}</div>
            <div className="text-2xl font-semibold mt-1">{value}</div>
          </div>
        );
      })}
    </div>
  );
};