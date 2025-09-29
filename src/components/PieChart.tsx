import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { MetricsPayload } from '@/types/metrics';

/**
 * PieChart renders a live updating donut chart.  It displays CPU usage
 * as a portion of total capacity with the remainder shown as idle.  The
 * component accepts a list of metrics samples and uses the most recent
 * sample to derive the segments.  If no data is provided the chart
 * renders nothing.  D3 is used to compute the pie layout and draw
 * arcs within an SVG.  A small label is placed in the centre to
 * display the current CPU percentage.
 */
export const PieChart: React.FC<{ data: MetricsPayload[]; width?: number; height?: number }> = ({
  data,
  width = 200,
  height = 200,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!data.length || !svgRef.current) return;
    const latest = data[data.length - 1];
    const cpu = Math.max(0, Math.min(100, latest.cpuUsage));
    const idle = 100 - cpu;

    const values = [cpu, idle];
    const colors = ['#059669', '#4b5563']; // green for used, grey for idle

    const radius = Math.min(width, height) / 2;
    const arcGen = d3.arc<d3.PieArcDatum<number>>().innerRadius(radius * 0.6).outerRadius(radius);
    const pieGen = d3
      .pie<number>()
      .sort(null)
      .value((d) => d);

    const pieData = pieGen(values);
    // Clear existing content
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    // Draw arcs
    g.selectAll('path')
      .data(pieData)
      .enter()
      .append('path')
      .attr('d', arcGen as any)
      .attr('fill', (_, i) => colors[i]);

    // Label in centre showing the CPU percentage
    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('fill', '#f3f4f6')
      .attr('font-size', radius * 0.35)
      .attr('font-weight', '600')
      .text(`${cpu.toFixed(0)}%`);
  }, [data, width, height]);

  // If no data, render an empty div to maintain layout
  if (!data.length) return <div style={{ width, height }} />;
  return <svg ref={svgRef} width={width} height={height} />;
};