import React from 'react';
import { useDataContext } from '@/context/DataContext';
import { StatsCards } from '@/components/StatsCards';
import { Controls } from '@/components/Controls';
import { LineChart } from '@/components/LineChart';
import { PieChart } from '@/components/PieChart';
import { BarChart } from '@/components/BarChart';

/**
 * The App component composes the overall layout of the real-time
 * dashboard.  It includes a header, the live KPI cards, interactive
 * controls and the different visualisations (line, pie and bar
 * charts).  Data from the DataContext is filtered according to the
 * selected time window before being passed to the charts.  The layout
 * uses CSS grid to adapt across screen sizes, stacking charts on
 * smaller screens and placing them side‑by‑side on larger devices.
 */
const App: React.FC = () => {
  const { dataSeries, options } = useDataContext();
  /*
   * Filter data to only include samples within the selected time window.  Use the
   * timestamp of the latest data point as the reference for the window so that
   * pausing the feed or delays in updates do not cause the window to drift
   * based on the client clock.  If no data exists yet, fall back to Date.now().
   */
  const lastTimestamp = dataSeries.length ? dataSeries[dataSeries.length - 1].timestamp : Date.now();
  const filtered = dataSeries.filter((d) => d.timestamp >= lastTimestamp - options.timeWindow);

  return (
    <div className="min-h-screen p-4 text-gray-200 bg-gray-900">
      <header className="mb-4">
        <h1 className="text-2xl font-bold">Real‑Time Performance Dashboard</h1>
      </header>
      <StatsCards />
      <Controls />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Main line chart occupies left column on large screens, full width on small */}
        <div className="w-full">
          <LineChart
            data={filtered}
            metric={options.metric}
            highlightAnomalies={options.highlightAnomalies}
            width={800}
            height={320}
          />
        </div>
        {/* Secondary charts stacked on top of each other on small screens, side‑by‑side on medium */}
        <div className="flex flex-col md:flex-row gap-4">
          <PieChart data={filtered} width={260} height={260} />
          <BarChart data={filtered} width={260} height={260} />
        </div>
      </div>
    </div>
  );
};

export default App;