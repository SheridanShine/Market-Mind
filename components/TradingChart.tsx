'use client';

import { useEffect, useRef } from 'react';
import { createChart, ColorType, IChartApi, CandlestickSeries } from 'lightweight-charts';

export function TradingChart({
  data,
  scrollToTime,
}: {
  data: any[];
  scrollToTime?: number;
}) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<any>(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#8a909c',
        fontFamily: 'IBM Plex Mono, ui-monospace, monospace',
        fontSize: 11,
      },
      grid: {
        vertLines: { color: 'rgba(35,39,48,0.7)' },
        horzLines: { color: 'rgba(35,39,48,0.7)' },
      },
      rightPriceScale: { borderColor: '#232730' },
      timeScale: { borderColor: '#232730', timeVisible: true, secondsVisible: false },
      crosshair: {
        vertLine: { color: '#ffa62b', width: 1, style: 2, labelBackgroundColor: '#ffa62b' },
        horzLine: { color: '#ffa62b', width: 1, style: 2, labelBackgroundColor: '#ffa62b' },
      },
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight,
    });

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#26b567',
      downColor: '#f0435a',
      borderVisible: false,
      wickUpColor: '#26b567',
      wickDownColor: '#f0435a',
    });

    candlestickSeries.setData(data);
    chartRef.current = chart;
    seriesRef.current = candlestickSeries;

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight,
        });
      }
    };
    window.addEventListener('resize', handleResize);
    return () => { window.removeEventListener('resize', handleResize); chart.remove(); };
  }, []);

  useEffect(() => {
    if (seriesRef.current && data.length > 0) seriesRef.current.setData(data);
  }, [data]);

  useEffect(() => {
    if (chartRef.current && scrollToTime) {
      const dataIndex = data.findIndex(d => d.time >= scrollToTime);
      if (dataIndex !== -1) {
        chartRef.current.timeScale().setVisibleLogicalRange({ from: Math.max(0, dataIndex - 30), to: dataIndex + 30 });
      }
    }
  }, [scrollToTime, data]);

  return <div ref={chartContainerRef} className="w-full h-full" />;
}
