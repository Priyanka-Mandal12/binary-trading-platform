import { useEffect, useRef } from 'react';
import { createChart, CandlestickSeries, ColorType } from 'lightweight-charts';
import { ZoomIn, ZoomOut, Maximize2, RotateCcw } from 'lucide-react';

function TradingChart({
  data = [],
  loading = false,
  asset = 'EUR/USD',
  timeframe = '1m',
  onVisibleRangeChange,
  onCrosshairMove,
  onSeriesReady,
}) {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const candleSeriesRef = useRef(null);
  const resizeObserverRef = useRef(null);

  // Create chart.
  useEffect(() => {
    const container = chartContainerRef.current;

    if (!container) return;

    const chart = createChart(container, {
      width: container.clientWidth,
      height: container.clientHeight || 500,

      layout: {
        background: {
          type: ColorType.Solid,
          color: '#121821',
        },
        textColor: '#8994a5',
        fontFamily: 'Inter, Arial, sans-serif',
      },

      grid: {
        vertLines: { color: '#202936' },
        horzLines: { color: '#202936' },
      },

      rightPriceScale: {
        borderColor: '#303b49',
        scaleMargins: {
          top: 0.1,
          bottom: 0.1,
        },
      },

      timeScale: {
        borderColor: '#303b49',
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 8,
      },

      crosshair: {
        mode: 0,
        vertLine: {
          color: '#64748b',
          width: 1,
          style: 2,
          labelBackgroundColor: '#3b82f6',
        },
        horzLine: {
          color: '#64748b',
          width: 1,
          style: 2,
          labelBackgroundColor: '#3b82f6',
        },
      },

      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: false,
      },

      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: true,
        pinch: true,
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#16c784',
      downColor: '#ea3943',
      borderUpColor: '#16c784',
      borderDownColor: '#ea3943',
      wickUpColor: '#16c784',
      wickDownColor: '#ea3943',
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;

    onSeriesReady?.(candleSeries);

    const handleVisibleRangeChange = (range) => {
      onVisibleRangeChange?.(range);
    };

    const handleCrosshairMove = (param) => {
      onCrosshairMove?.(param);
    };

    chart.timeScale().subscribeVisibleTimeRangeChange(handleVisibleRangeChange);

    chart.subscribeCrosshairMove(handleCrosshairMove);

    resizeObserverRef.current = new ResizeObserver((entries) => {
      if (!entries.length) return;

      const { width, height } = entries[0].contentRect;

      chart.applyOptions({
        width: Math.floor(width),
        height: Math.max(300, Math.floor(height)),
      });
    });

    resizeObserverRef.current.observe(container);

    return () => {
      resizeObserverRef.current?.disconnect();

      chart.timeScale().unsubscribeVisibleTimeRangeChange(handleVisibleRangeChange);

      chart.unsubscribeCrosshairMove(handleCrosshairMove);

      onSeriesReady?.(null);

      chart.remove();

      chartRef.current = null;
      candleSeriesRef.current = null;
      resizeObserverRef.current = null;
    };
  }, []);

  // Update chart data when market data changes.
  useEffect(() => {
    const candleSeries = candleSeriesRef.current;
    const chart = chartRef.current;

    if (!candleSeries || !chart || !Array.isArray(data)) {
      return;
    }

    try {
      const formattedData = data
        .filter(
          (candle) =>
            candle &&
            candle.time !== undefined &&
            Number.isFinite(Number(candle.open)) &&
            Number.isFinite(Number(candle.high)) &&
            Number.isFinite(Number(candle.low)) &&
            Number.isFinite(Number(candle.close)) &&
            Number(candle.high) >= Number(candle.low)
        )
        .map((candle) => ({
          time: candle.time,
          open: Number(candle.open),
          high: Number(candle.high),
          low: Number(candle.low),
          close: Number(candle.close),
        }))
        .sort((a, b) => {
          const timeA = typeof a.time === 'number' ? a.time : new Date(a.time).getTime();

          const timeB = typeof b.time === 'number' ? b.time : new Date(b.time).getTime();

          return timeA - timeB;
        });

      const uniqueData = formattedData.filter(
        (candle, index, array) => index === 0 || candle.time !== array[index - 1].time
      );

      candleSeries.setData(uniqueData);

      if (uniqueData.length > 0) {
        chart.timeScale().fitContent();
      }
    } catch (error) {
      console.error('Unable to update chart data:', error);
    }
  }, [data]);

  // Reset chart when selected market or timeframe changes.
  useEffect(() => {
    const chart = chartRef.current;
    const candleSeries = candleSeriesRef.current;

    if (!chart || !candleSeries) return;

    candleSeries.setData([]);

    chart.timeScale().fitContent();
  }, [asset, timeframe]);

  const handleZoomIn = () => {
    const chart = chartRef.current;
    if (!chart) return;

    const range = chart.timeScale().getVisibleLogicalRange();

    if (!range) return;

    const center = (range.from + range.to) / 2;
    const width = Math.max(5, (range.to - range.from) * 0.8);

    chart.timeScale().setVisibleLogicalRange({
      from: center - width / 2,
      to: center + width / 2,
    });
  };

  const handleZoomOut = () => {
    const chart = chartRef.current;
    if (!chart) return;

    const range = chart.timeScale().getVisibleLogicalRange();

    if (!range) return;

    const center = (range.from + range.to) / 2;
    const width = (range.to - range.from) * 1.25;

    chart.timeScale().setVisibleLogicalRange({
      from: center - width / 2,
      to: center + width / 2,
    });
  };

  const handleReset = () => {
    chartRef.current?.timeScale().fitContent();
  };

  return (
    <section className="flex h-full min-h-[420px] flex-col overflow-hidden rounded-xl border border-[#252e3a] bg-[#121821]">
      <div className="flex min-h-[52px] flex-wrap items-center justify-between gap-3 border-b border-[#252e3a] px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Price Chart</h2>

          <p className="mt-1 text-xs text-[#8994a5]">
            {asset} · {timeframe} · Candlestick
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleZoomIn}
            title="Zoom in"
            className="rounded-md p-2 text-[#8994a5] transition hover:bg-[#202a37] hover:text-white"
          >
            <ZoomIn size={17} />
          </button>

          <button
            type="button"
            onClick={handleZoomOut}
            title="Zoom out"
            className="rounded-md p-2 text-[#8994a5] transition hover:bg-[#202a37] hover:text-white"
          >
            <ZoomOut size={17} />
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="Fit chart"
            className="rounded-md p-2 text-[#8994a5] transition hover:bg-[#202a37] hover:text-white"
          >
            <Maximize2 size={17} />
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="Reset chart view"
            className="rounded-md p-2 text-[#8994a5] transition hover:bg-[#202a37] hover:text-white"
          >
            <RotateCcw size={17} />
          </button>
        </div>
      </div>

      <div className="relative min-h-0 flex-1">
        <div ref={chartContainerRef} className="absolute inset-0" />

        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#121821]/70">
            <div className="flex items-center gap-2 text-sm text-[#a0aaba]">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#3b82f6] border-t-transparent" />
              Loading market data...
            </div>
          </div>
        )}

        {!loading && data.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-sm font-medium text-[#a0aaba]">Waiting for market data</p>

              <p className="mt-1 text-xs text-[#778395]">
                Historical candles will appear here when available.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default TradingChart;
