import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { MetricsPayload, MetricKey } from '@/types/metrics';

interface LineChartProps {
  data: MetricsPayload[];
  metric: MetricKey;
  width?: number;
  height?: number;
  highlightAnomalies?: boolean;
}

export const LineChart: React.FC<LineChartProps> = ({
  data,
  metric,
  width = 800,
  height = 300,
  highlightAnomalies = false,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const xAxisRef = useRef<SVGGElement | null>(null);
  const yAxisRef = useRef<SVGGElement | null>(null);
  const contentRef = useRef<SVGGElement | null>(null);

  // Define margins and inner dimensions once per render
  const margin = { top: 12, right: 20, bottom: 30, left: 50 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  useEffect(() => {
    // Only render when we have data and refs are available
    if (!data.length || !svgRef.current || !xAxisRef.current || !yAxisRef.current || !contentRef.current) {
      return;
    }
    // Create scales with clamping to ensure values outside domain map to edges
    const xScale = d3
      .scaleTime()
      .domain(d3.extent(data, (d) => new Date(d.timestamp)) as [Date, Date])
      .range([0, innerWidth])
      .clamp(true);
    // Determine y domain with padding to avoid zero height
    const values = data.map((d) => d[metric] as number);
    const yMin = d3.min(values) ?? 0;
    const yMax = d3.max(values) ?? 1;
    const yPadding = (yMax - yMin) * 0.1 || 1;
    const yScale = d3
      .scaleLinear()
      .domain([yMin - yPadding, yMax + yPadding])
      .range([innerHeight, 0])
      .clamp(true);

    // Update axes
    const xAxis = d3.axisBottom<Date>(xScale).ticks(5).tickFormat(d3.timeFormat('%H:%M:%S') as any);
    const yAxis = d3.axisLeft<number>(yScale).ticks(5);
    d3.select(xAxisRef.current).call(xAxis);
    d3.select(yAxisRef.current).call(yAxis);

    // Select the content group for drawing line and anomalies
    const contentG = d3.select(contentRef.current);
    // Clear previous elements
    contentG.selectAll('.line-path').remove();
    contentG.selectAll('.anomaly').remove();

    // Line generator
    const line = d3
      .line<MetricsPayload>()
      .x((d) => xScale(new Date(d.timestamp)))
      .y((d) => yScale(d[metric] as number))
      .curve(d3.curveMonotoneX);

    // Append the line path
    contentG
      .append('path')
      .datum(data)
      .attr('class', 'line-path')
      .attr('fill', 'none')
      .attr('stroke', '#3b82f6')
      .attr('stroke-width', 2)
      .attr('d', line as any);

    // Draw anomaly markers if enabled
    if (highlightAnomalies) {
      const thresholds: Record<MetricKey, number> = {
        cpuUsage: 80,
        memoryUsage: 16000,
        networkLatency: 150,
        throughput: 80,
      };
      contentG
        .selectAll('.anomaly')
        .data(data.filter((d) => (d[metric] as number) > thresholds[metric]))
        .enter()
        .append('circle')
        .attr('class', 'anomaly')
        .attr('cx', (d) => xScale(new Date(d.timestamp)))
        .attr('cy', (d) => yScale(d[metric] as number))
        .attr('r', 4)
        .attr('fill', '#dc2626');
    }
  }, [data, metric, innerWidth, innerHeight, highlightAnomalies]);

  // Generate a unique clip path id based on metric
  const clipId = `clip-${metric}`;
  return (
    <svg ref={svgRef} width={width} height={height} className="bg-gray-800 rounded">
      <defs>
        <clipPath id={clipId}>
          <rect x={0} y={0} width={innerWidth} height={innerHeight} />
        </clipPath>
      </defs>
      {/* Plotting area with margins */}
      <g transform={`translate(${margin.left},${margin.top})`}>
        {/* Content group with clipping to keep drawings within bounds */}
        <g ref={contentRef} clipPath={`url(#${clipId})`} />
        {/* Axes groups */}
        <g ref={xAxisRef} transform={`translate(0, ${innerHeight})`} />
        <g ref={yAxisRef} />
      </g>
    </svg>
  );
};