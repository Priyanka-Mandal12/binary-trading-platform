import { useCallback, useState } from 'react';
import tradeService from '../services/tradeService';

function useTradeExecution() {
  const [submitting, setSubmitting] = useState(false);
  const [tradeResult, setTradeResult] = useState(null);
  const [error, setError] = useState(null);

  const executeTrade = useCallback(
    async (tradeDetails) => {
      if (submitting) return null;

      setSubmitting(true);
      setError(null);
      setTradeResult(null);

      try {
        const response = await tradeService.createTrade(tradeDetails);

        setTradeResult(response.trade ?? response);

        return response;
      } catch (err) {
        const message =
          err.response?.data?.message || err.message || 'Unable to submit trade request.';

        setError(message);
        return null;
      } finally {
        setSubmitting(false);
      }
    },
    [submitting]
  );

  const clearTradeResult = () => {
    setTradeResult(null);
    setError(null);
  };

  return {
    submitting,
    tradeResult,
    error,
    executeTrade,
    clearTradeResult,
  };
}

export default useTradeExecution;
