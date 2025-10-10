import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardBody,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Select,
  SimpleGrid,
  Stack,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Text,
  Badge,
} from '@chakra-ui/react';
import TVChart from '../components/TVChart';
import { generateBacktestResult, formatCurrency, formatPercentage } from '../utils/mockData';
import type { BacktestResult } from '../types';
import { format } from 'date-fns';

export default function BacktestPage() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<BacktestResult | null>(null);

  const [config, setConfig] = useState({
    strategy: '',
    symbol: 'BTC/USDT',
    timeframe: '1h',
    start_date: '',
    end_date: '',
  });

  const handleRunBacktest = async () => {
    if (!config.strategy || !config.start_date || !config.end_date) {
      return;
    }

    setRunning(true);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    const backtestResult = generateBacktestResult();
    setResult(backtestResult);
    setRunning(false);
  };

  return (
    <Box>
      <Heading size="lg" mb={6}>
        Backtest
      </Heading>

      <Card mb={6}>
        <CardBody>
          <Heading size="md" mb={4}>
            Configuration
          </Heading>
          <Stack spacing={4}>
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
              <FormControl isRequired>
                <FormLabel>Strategy</FormLabel>
                <Select
                  placeholder="Select strategy"
                  value={config.strategy}
                  onChange={(e) => setConfig({ ...config, strategy: e.target.value })}
                >
                  <option value="ma-cross">Moving Average Crossover</option>
                  <option value="rsi">RSI Oversold</option>
                  <option value="macd">MACD Divergence</option>
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Symbol</FormLabel>
                <Input
                  placeholder="BTC/USDT"
                  value={config.symbol}
                  onChange={(e) => setConfig({ ...config, symbol: e.target.value })}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Timeframe</FormLabel>
                <Select
                  value={config.timeframe}
                  onChange={(e) => setConfig({ ...config, timeframe: e.target.value })}
                >
                  <option value="1m">1 Minute</option>
                  <option value="5m">5 Minutes</option>
                  <option value="15m">15 Minutes</option>
                  <option value="1h">1 Hour</option>
                  <option value="4h">4 Hours</option>
                  <option value="1d">1 Day</option>
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Date Range</FormLabel>
                <SimpleGrid columns={2} spacing={2}>
                  <Input
                    type="date"
                    value={config.start_date}
                    onChange={(e) => setConfig({ ...config, start_date: e.target.value })}
                  />
                  <Input
                    type="date"
                    value={config.end_date}
                    onChange={(e) => setConfig({ ...config, end_date: e.target.value })}
                  />
                </SimpleGrid>
              </FormControl>
            </SimpleGrid>

            <Button
              colorScheme="teal"
              onClick={handleRunBacktest}
              isLoading={running}
              loadingText="Running backtest..."
            >
              Run Backtest
            </Button>
          </Stack>
        </CardBody>
      </Card>

      {result && (
        <>
          <Card mb={6}>
            <CardBody>
              <Heading size="md" mb={4}>
                Equity Curve
              </Heading>
              <TVChart data={result.equity_curve} type="area" height={350} />
            </CardBody>
          </Card>

          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6} mb={6}>
            <Card>
              <CardBody>
                <Stat>
                  <StatLabel>Total Return</StatLabel>
                  <StatNumber color={result.total_return >= 0 ? 'green.500' : 'red.500'}>
                    {formatPercentage(result.total_return)}
                  </StatNumber>
                  <StatHelpText>
                    {formatCurrency((10000 * result.total_return) / 100)}
                  </StatHelpText>
                </Stat>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <Stat>
                  <StatLabel>Sharpe Ratio</StatLabel>
                  <StatNumber>{result.sharpe_ratio.toFixed(2)}</StatNumber>
                  <StatHelpText>Risk-adjusted return</StatHelpText>
                </Stat>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <Stat>
                  <StatLabel>Max Drawdown</StatLabel>
                  <StatNumber color="red.500">
                    {formatPercentage(result.max_drawdown)}
                  </StatNumber>
                  <StatHelpText>Peak to trough decline</StatHelpText>
                </Stat>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <Stat>
                  <StatLabel>Win Rate</StatLabel>
                  <StatNumber>{result.win_rate.toFixed(1)}%</StatNumber>
                  <StatHelpText>Percentage of winning trades</StatHelpText>
                </Stat>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <Stat>
                  <StatLabel>Total Trades</StatLabel>
                  <StatNumber>{result.total_trades}</StatNumber>
                  <StatHelpText>Number of completed trades</StatHelpText>
                </Stat>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <Stat>
                  <StatLabel>Profit Factor</StatLabel>
                  <StatNumber color={result.profit_factor >= 1 ? 'green.500' : 'red.500'}>
                    {result.profit_factor.toFixed(2)}
                  </StatNumber>
                  <StatHelpText>Gross profit / Gross loss</StatHelpText>
                </Stat>
              </CardBody>
            </Card>
          </SimpleGrid>

          <Card>
            <CardBody>
              <Heading size="md" mb={4}>
                Trade History
              </Heading>
              <Box overflowX="auto">
                <Table variant="simple" size="sm">
                  <Thead>
                    <Tr>
                      <Th>Entry Time</Th>
                      <Th>Exit Time</Th>
                      <Th>Side</Th>
                      <Th isNumeric>Entry Price</Th>
                      <Th isNumeric>Exit Price</Th>
                      <Th isNumeric>PnL</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {result.trades.slice(0, 20).map((trade) => (
                      <Tr key={trade.id}>
                        <Td fontSize="xs">{format(new Date(trade.entry_time), 'MMM dd HH:mm')}</Td>
                        <Td fontSize="xs">{format(new Date(trade.exit_time), 'MMM dd HH:mm')}</Td>
                        <Td>
                          <Badge colorScheme={trade.side === 'buy' ? 'green' : 'red'}>
                            {trade.side}
                          </Badge>
                        </Td>
                        <Td isNumeric fontSize="xs">{formatCurrency(trade.entry_price)}</Td>
                        <Td isNumeric fontSize="xs">{formatCurrency(trade.exit_price)}</Td>
                        <Td isNumeric>
                          <Text
                            fontSize="xs"
                            color={trade.pnl >= 0 ? 'green.500' : 'red.500'}
                            fontWeight="medium"
                          >
                            {formatCurrency(trade.pnl)}
                          </Text>
                        </Td>
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              </Box>
              {result.trades.length > 20 && (
                <Text fontSize="sm" color="gray.500" mt={4} textAlign="center">
                  Showing 20 of {result.trades.length} trades
                </Text>
              )}
            </CardBody>
          </Card>
        </>
      )}
    </Box>
  );
}
