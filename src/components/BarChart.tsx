import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { MetricsPayload } from '@/types/metrics';

/**
 * BarChart renders a snapshot comparison of several metrics.  It
 * displays the most recent data point as a set of bars representing
 * CPU usage, memory usage, network latency and throughput relative to
 * their maximum values.  This gives the viewer a quick overview of
 * resource utilisation across different categories.  If no data is
 * provided the component renders an empty space with the specified
 * dimensions.
 */
export const BarChart: React.FC<{ data: MetricsPayload[]; width?: number; height?: number }> = ({
  data,
  width = 350,
  height = 250,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!data.length || !svgRef.current) return;
    const latest = data[data.length - 1];

    // Define categories and their max values for scaling
    const categories: { name: string; value: number; max: number; color: string }[] = [
      { name: 'CPU', value: latest.cpuUsage, max: 100, color: '#3b82f6' },
      { name: 'Memory', value: latest.memoryUsage / 1024, max: 32, color: '#ef4444' }, // value in GB, max 32GB
      { name: 'Latency', value: latest.networkLatency, max: 200, color: '#f59e0b' },
      { name: 'Throughput', value: latest.throughput, max: 100, color: '#10b981' },
    ];

    const margin = { top: 20, right: 20, bottom: 40, left: 40 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const xScale = d3
      .scaleBand()
      .domain(categories.map((d) => d.name))
      .range([0, innerWidth])
      .padding(0.3);
    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(categories, (d) => d.max)!])
      .range([innerHeight, 0]);

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // Draw bars
    g.selectAll('rect')
      .data(categories)
      .enter()
      .append('rect')
      .attr('x', (d) => xScale(d.name)!)
      .attr('y', (d) => yScale(d.value))
      .attr('width', xScale.bandwidth())
      .attr('height', (d) => innerHeight - yScale(d.value))
      .attr('fill', (d) => d.color)
      .attr('rx', 4);

    // Add value labels above bars
    g.selectAll('text.value')
      .data(categories)
      .enter()
      .append('text')
      .attr('class', 'value')
      .attr('x', (d) => (xScale(d.name)! + xScale.bandwidth() / 2))
      .attr('y', (d) => yScale(d.value) - 4)
      .attr('text-anchor', 'middle')
      .attr('fill', '#f3f4f6')
      .attr('font-size', '12px')
      .text((d) => {
        // Format value depending on metric for readability
        if (d.name === 'Memory') return `${d.value.toFixed(1)} GB`;
        if (d.name === 'CPU') return `${d.value.toFixed(1)}%`;
        if (d.name === 'Latency') return `${d.value.toFixed(0)} ms`;
        return `${d.value.toFixed(1)} Mbps`;
      });

    // Draw x-axis
    const xAxis = d3.axisBottom<string>(xScale);
    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .selectAll('text')
      .attr('fill', '#9ca3af');

    // Draw y-axis (hidden ticks for cleaner look but keep line)
    const yAxis = d3.axisLeft(yScale).ticks(4);
    g.append('g')
      .call(yAxis)
      .selectAll('text')
      .attr('fill', '#9ca3af');

    // Customize axis lines and ticks color
    g.selectAll('line')
      .attr('stroke', '#374151');
    g.selectAll('path')
      .attr('stroke', '#374151');
  }, [data, width, height]);

  if (!data.length) return <div style={{ width, height }} />;
  return <svg ref={svgRef} width={width} height={height} />;
};