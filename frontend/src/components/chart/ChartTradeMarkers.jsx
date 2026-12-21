import { useEffect } from 'react';
import { createSeriesMarkers } from 'lightweight-charts';

function ChartTradeMarkers({ series, markers = [] }) {
  useEffect(() => {
    if (!series) return;

    const validMarkers = markers
      .filter((marker) => {
        return (
          marker &&
          marker.time !== undefined &&
          ['BUY', 'SELL'].includes(String(marker.direction).toUpperCase())
        );
      })
      .map((marker) => {
        const isBuy = String(marker.direction).toUpperCase() === 'BUY';

        return {
          time: marker.time,
          position: isBuy ? 'belowBar' : 'aboveBar',
          color: isBuy ? '#16c784' : '#ea3943',
          shape: isBuy ? 'arrowUp' : 'arrowDown',
          text: `${isBuy ? 'BUY' : 'SELL'}${marker.label ? ` · ${marker.label}` : ''}`,
        };
      })
      .sort((a, b) => {
        const timeA = typeof a.time === 'number' ? a.time : new Date(a.time).getTime();

        const timeB = typeof b.time === 'number' ? b.time : new Date(b.time).getTime();

        return timeA - timeB;
      });

    const markerPlugin = createSeriesMarkers(series, validMarkers);

    return () => {
      markerPlugin.detach();
    };
  }, [series, markers]);

  return null;
}

export default ChartTradeMarkers;
