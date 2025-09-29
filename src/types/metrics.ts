export interface MetricsPayload {
  timestamp: number;
  cpuUsage: number; // Percentage 0-100
  memoryUsage: number; // In MB
  networkLatency: number; // In ms
  throughput: number; // In Mbps
}

export type MetricKey = keyof Omit<MetricsPayload, 'timestamp'>;

export interface ChartOptions {
  metric: MetricKey;
  timeWindow: number; // milliseconds of data to display
  paused: boolean;
  highlightAnomalies: boolean;
}