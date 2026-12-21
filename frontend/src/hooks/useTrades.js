import useOpenTrades from './useOpenTrades';
import useTradeExecution from './useTradeExecution';

function useTrades() {
  const { trades, loading: tradesLoading, error: tradesError, refreshTrades } = useOpenTrades();

  const {
    submitting,
    tradeResult,
    error: executionError,
    executeTrade,
    clearTradeResult,
  } = useTradeExecution();

  const handleExecuteTrade = async (tradeDetails) => {
    const response = await executeTrade(tradeDetails);

    if (response) {
      await refreshTrades();
    }

    return response;
  };

  return {
    trades,
    tradesLoading,
    submitting,
    tradeResult,
    error: executionError || tradesError,
    executeTrade: handleExecuteTrade,
    refreshTrades,
    clearTradeResult,
  };
}

export default useTrades;
