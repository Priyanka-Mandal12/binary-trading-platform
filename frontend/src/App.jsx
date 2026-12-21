import AppRoutes from './routes/AppRoutes';
import { TradingProvider } from './context/TradingContext';

function App() {
  return (
    <TradingProvider>
      <AppRoutes />
    </TradingProvider>
  );
}

export default App;
