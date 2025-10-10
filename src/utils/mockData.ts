import type { TimeSeriesData, OHLCVData, BacktestResult, Trade } from '../types';

export function generateTimeSeriesData(
  days: number = 30,
  startValue: number = 10000,
  volatility: number = 0.02,
  trend: number = 0.001
): TimeSeriesData[] {
  const data: TimeSeriesData[] = [];
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  let value = startValue;

  for (let i = days; i >= 0; i--) {
    const change = (Math.random() - 0.5) * 2 * volatility + trend;
    value = value * (1 + change);

    data.push({
      time: Math.floor((now - i * dayMs) / 1000),
      value: Number(value.toFixed(2)),
    });
  }

  return data;
}

export function generateOHLCVData(
  days: number = 30,
  startPrice: number = 40000
): OHLCVData[] {
  const data: OHLCVData[] = [];
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  let price = startPrice;

  for (let i = days; i >= 0; i--) {
    const open = price;
    const change = (Math.random() - 0.48) * 0.05;
    price = price * (1 + change);
    const close = price;
    const high = Math.max(open, close) * (1 + Math.random() * 0.02);
    const low = Math.min(open, close) * (1 - Math.random() * 0.02);
    const volume = Math.random() * 10000 + 5000;

    data.push({
      time: Math.floor((now - i * dayMs) / 1000),
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume: Number(volume.toFixed(2)),
    });
  }

  return data;
}

export function generateSparklineData(points: number = 20): TimeSeriesData[] {
  const data: TimeSeriesData[] = [];
  const now = Date.now();
  const hourMs = 60 * 60 * 1000;
  let value = 50 + Math.random() * 20;

  for (let i = points; i >= 0; i--) {
    const change = (Math.random() - 0.5) * 5;
    value = Math.max(0, Math.min(100, value + change));

    data.push({
      time: Math.floor((now - i * hourMs) / 1000),
      value: Number(value.toFixed(2)),
    });
  }

  return data;
}

export function generateBacktestResult(): BacktestResult {
  const equityCurve = generateTimeSeriesData(90, 10000, 0.015, 0.002);
  const numTrades = Math.floor(Math.random() * 50) + 30;
  const trades: Trade[] = [];

  for (let i = 0; i < numTrades; i++) {
    const entryTime = Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000;
    const duration = Math.random() * 5 * 24 * 60 * 60 * 1000;
    const exitTime = entryTime + duration;
    const entryPrice = 40000 + Math.random() * 10000;
    const pnlPercentage = (Math.random() - 0.4) * 10;
    const exitPrice = entryPrice * (1 + pnlPercentage / 100);
    const pnl = (exitPrice - entryPrice) * (Math.random() * 0.1 + 0.01);

    trades.push({
      id: `trade-${i}`,
      entry_time: new Date(entryTime).toISOString(),
      exit_time: new Date(exitTime).toISOString(),
      pair: 'BTC/USDT',
      side: Math.random() > 0.5 ? 'buy' : 'sell',
      entry_price: Number(entryPrice.toFixed(2)),
      exit_price: Number(exitPrice.toFixed(2)),
      pnl: Number(pnl.toFixed(2)),
      pnl_percentage: Number(pnlPercentage.toFixed(2)),
      duration: Math.floor(duration / 1000),
    });
  }

  const winningTrades = trades.filter((t) => t.pnl > 0).length;
  const finalEquity = equityCurve[equityCurve.length - 1].value;
  const totalReturn = ((finalEquity - 10000) / 10000) * 100;
  const winRate = (winningTrades / numTrades) * 100;

  const returns = equityCurve.map((point, i) => {
    if (i === 0) return 0;
    return (point.value - equityCurve[i - 1].value) / equityCurve[i - 1].value;
  });
  const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
  const stdDev = Math.sqrt(
    returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length
  );
  const sharpeRatio = (avgReturn / stdDev) * Math.sqrt(252);

  const drawdowns = equityCurve.map((point, i) => {
    const peak = Math.max(...equityCurve.slice(0, i + 1).map((p) => p.value));
    return ((point.value - peak) / peak) * 100;
  });
  const maxDrawdown = Math.min(...drawdowns);

  const grossProfit = trades.filter((t) => t.pnl > 0).reduce((sum, t) => sum + t.pnl, 0);
  const grossLoss = Math.abs(trades.filter((t) => t.pnl < 0).reduce((sum, t) => sum + t.pnl, 0));
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit;

  return {
    id: 'backtest-1',
    config: {
      strategy_id: 'strategy-1',
      symbol: 'BTC/USDT',
      timeframe: '1h',
      start_date: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
      end_date: new Date().toISOString(),
    },
    total_return: Number(totalReturn.toFixed(2)),
    sharpe_ratio: Number(sharpeRatio.toFixed(2)),
    max_drawdown: Number(maxDrawdown.toFixed(2)),
    win_rate: Number(winRate.toFixed(2)),
    total_trades: numTrades,
    profit_factor: Number(profitFactor.toFixed(2)),
    equity_curve: equityCurve,
    trades,
    created_at: new Date().toISOString(),
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercentage(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

export function formatNumber(value: number): string {
  if (value >= 1e9) {
    return `$${(value / 1e9).toFixed(2)}B`;
  }
  if (value >= 1e6) {
    return `$${(value / 1e6).toFixed(2)}M`;
  }
  if (value >= 1e3) {
    return `$${(value / 1e3).toFixed(2)}K`;
  }
  return formatCurrency(value);
}
