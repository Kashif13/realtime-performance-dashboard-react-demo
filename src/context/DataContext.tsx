import React, { createContext, useContext, useState, useCallback } from 'react';
import { MetricsPayload, MetricKey, ChartOptions } from '@/types/metrics';
import { useWebSocket } from '@/hooks/useWebSocket';

interface DataContextValue {
  dataSeries: MetricsPayload[];
  latest: MetricsPayload | null;
  options: ChartOptions;
  setMetric: (metric: MetricKey) => void;
  setTimeWindow: (ms: number) => void;
  togglePaused: () => void;
  toggleHighlight: () => void;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [dataSeries, setDataSeries] = useState<MetricsPayload[]>([]);
  const [latest, setLatest] = useState<MetricsPayload | null>(null);
  const [options, setOptions] = useState<ChartOptions>({
    metric: 'cpuUsage',
    timeWindow: 60_000, // 1 minute default
    paused: false,
    highlightAnomalies: false,
  });

  const handleNewData = useCallback(
    (data: MetricsPayload) => {
      setLatest(data);
      setDataSeries((prev) => {
        const next = [...prev, data];
        // Keep maximum length to ~3600 (1 hour of seconds) to avoid memory blowup
        return next.length > 3600 ? next.slice(next.length - 3600) : next;
      });
    },
    []
  );

  // Connect to WebSocket; when paused, the hook will tear down the connection
  useWebSocket(options.paused ? '' : 'ws://localhost:8080', handleNewData, options.paused);

  const setMetric = (metric: MetricKey) => {
    setOptions((opts) => ({ ...opts, metric }));
  };
  const setTimeWindow = (ms: number) => {
    setOptions((opts) => ({ ...opts, timeWindow: ms }));
  };
  const togglePaused = () => {
    setOptions((opts) => ({ ...opts, paused: !opts.paused }));
  };
  const toggleHighlight = () => {
    setOptions((opts) => ({ ...opts, highlightAnomalies: !opts.highlightAnomalies }));
  };

  return (
    <DataContext.Provider
      value={{ dataSeries, latest, options, setMetric, setTimeWindow, togglePaused, toggleHighlight }}
    >
      {children}
    </DataContext.Provider>
  );
};

export function useDataContext(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useDataContext must be used within a DataProvider');
  }
  return ctx;
}