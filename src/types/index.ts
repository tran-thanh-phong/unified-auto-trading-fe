export interface Bot {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'stopped';
  strategy_id: string;
  strategy_name?: string;
  exchange: string;
  pair: string;
  mode: 'live' | 'paper' | 'backtest';
  budget: number;
  pnl: number;
  pnl_percentage: number;
  created_at: string;
  updated_at: string;
  user_id: string;
}

export interface Strategy {
  id: string;
  name: string;
  engine: 'pinescript' | 'python' | 'javascript';
  description: string;
  parameters: Record<string, any>;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
  user_id: string;
}

export interface Connector {
  id: string;
  label: string;
  exchange: 'binance' | 'bybit' | 'coinbase';
  api_key: string;
  status: 'connected' | 'disconnected' | 'error';
  last_used: string;
  created_at: string;
  user_id: string;
}

export interface BacktestConfig {
  strategy_id: string;
  symbol: string;
  timeframe: '1m' | '5m' | '15m' | '1h' | '4h' | '1d';
  start_date: string;
  end_date: string;
}

export interface BacktestResult {
  id: string;
  config: BacktestConfig;
  total_return: number;
  sharpe_ratio: number;
  max_drawdown: number;
  win_rate: number;
  total_trades: number;
  profit_factor: number;
  equity_curve: TimeSeriesData[];
  trades: Trade[];
  created_at: string;
}

export interface Trade {
  id: string;
  entry_time: string;
  exit_time: string;
  pair: string;
  side: 'buy' | 'sell';
  entry_price: number;
  exit_price: number;
  pnl: number;
  pnl_percentage: number;
  duration: number;
}

export interface TimeSeriesData {
  time: string | number;
  value: number;
}

export interface OHLCVData {
  time: string | number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface User {
  id: string;
  email: string;
  display_name?: string;
  timezone?: string;
  created_at: string;
}
