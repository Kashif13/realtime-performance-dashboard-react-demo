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

  useEffect(() => {
    if (!data.length || !svgRef.current || !xAxisRef.current || !yAxisRef.current) return;

    // Define dimensions
    const margin = { top: 10, right: 20, bottom: 30, left: 50 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Create scales
    const xScale = d3
      .scaleTime()
      .domain(d3.extent(data, (d) => new Date(d.timestamp)) as [Date, Date])
      .range([0, innerWidth]);
    const yExtent = d3.extent(data, (d) => d[metric] as number) as [number, number];
    // Provide some padding to y axis
    const yPadding = (yExtent[1] - yExtent[0]) * 0.1 || 1;
    const yScale = d3
      .scaleLinear()
      .domain([yExtent[0] - yPadding, yExtent[1] + yPadding])
      .range([innerHeight, 0]);

    // Axis generators
    const xAxis = d3.axisBottom<Date>(xScale).ticks(5).tickFormat(d3.timeFormat('%H:%M:%S') as any);
    const yAxis = d3.axisLeft<number>(yScale).ticks(5);

    d3.select(xAxisRef.current).attr('transform', `translate(0,${innerHeight})`).call(xAxis);
    d3.select(yAxisRef.current).call(yAxis);

    // Line generator
    const line = d3
      .line<MetricsPayload>()
      .x((d) => xScale(new Date(d.timestamp)))
      .y((d) => yScale(d[metric] as number))
      .curve(d3.curveMonotoneX);

    const svg = d3.select(svgRef.current);
    // remove old path
    svg.selectAll('.line-path').remove();

    svg
      .append('path')
      .datum(data)
      .attr('class', 'line-path')
      .attr('fill', 'none')
      .attr('stroke', '#3b82f6')
      .attr('stroke-width', 2)
      .attr('d', line as any);

    // Anomaly markers: highlight points above threshold
    svg.selectAll('.anomaly').remove();
    if (highlightAnomalies) {
      const thresholds: Record<MetricKey, number> = {
        cpuUsage: 80,
        memoryUsage: 16000,
        networkLatency: 150,
        throughput: 80,
      };
      svg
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
  }, [data, metric, width, height, highlightAnomalies]);

  return (
    <svg ref={svgRef} width={width} height={height} className="bg-gray-800 rounded">
      <g transform={`translate(50,10)`}>
        <g ref={xAxisRef} />
        <g ref={yAxisRef} />
      </g>
    </svg>
  );
};