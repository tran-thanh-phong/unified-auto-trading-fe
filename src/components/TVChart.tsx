import { useEffect, useRef } from 'react';
import { Box, Skeleton, useColorMode } from '@chakra-ui/react';
import { createChart, type IChartApi, type ISeriesApi } from 'lightweight-charts';
import type { TimeSeriesData, OHLCVData } from '../types';

interface TVChartProps {
  data: TimeSeriesData[] | OHLCVData[];
  type?: 'line' | 'area' | 'candlestick';
  height?: number;
  loading?: boolean;
}

export default function TVChart({
  data,
  type = 'line',
  height = 300,
  loading = false,
}: TVChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<any> | null>(null);
  const { colorMode } = useColorMode();

  useEffect(() => {
    if (!chartContainerRef.current || loading || data.length === 0) return;

    const isDark = colorMode === 'dark';

    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height,
      layout: {
        background: { color: isDark ? '#1A202C' : '#FFFFFF' },
        textColor: isDark ? '#E2E8F0' : '#2D3748',
      },
      grid: {
        vertLines: { color: isDark ? '#2D3748' : '#E2E8F0' },
        horzLines: { color: isDark ? '#2D3748' : '#E2E8F0' },
      },
      crosshair: {
        mode: 1,
      },
      rightPriceScale: {
        borderColor: isDark ? '#2D3748' : '#E2E8F0',
      },
      timeScale: {
        borderColor: isDark ? '#2D3748' : '#E2E8F0',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    chartRef.current = chart;

    let series: ISeriesApi<any>;

    if (type === 'candlestick') {
      series = chart.addCandlestickSeries({
        upColor: '#26a69a',
        downColor: '#ef5350',
        borderVisible: false,
        wickUpColor: '#26a69a',
        wickDownColor: '#ef5350',
      });
      series.setData(data as any);
    } else if (type === 'area') {
      series = chart.addAreaSeries({
        lineColor: '#319795',
        topColor: 'rgba(49, 151, 149, 0.4)',
        bottomColor: 'rgba(49, 151, 149, 0.0)',
        lineWidth: 2,
      });
      series.setData(data as any);
    } else {
      series = chart.addLineSeries({
        color: '#319795',
        lineWidth: 2,
      });
      series.setData(data as any);
    }

    seriesRef.current = series;

    chart.timeScale().fitContent();

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [data, type, height, colorMode, loading]);

  if (loading) {
    return <Skeleton height={`${height}px`} borderRadius="md" />;
  }

  return <Box ref={chartContainerRef} borderRadius="md" />;
}
