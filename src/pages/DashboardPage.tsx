import { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Heading,
  Card,
  CardBody,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatArrow,
  Icon,
  Text,
  SimpleGrid,
  Flex,
  ButtonGroup,
  Button,
} from '@chakra-ui/react';
import { FaRobot, FaDollarSign, FaChartLine, FaExchangeAlt } from 'react-icons/fa';
import TVChart from '../components/TVChart';
import { generateTimeSeriesData, generateSparklineData, formatCurrency, formatPercentage } from '../utils/mockData';
import type { TimeSeriesData } from '../types';

interface KPIData {
  label: string;
  value: string;
  change: number;
  icon: any;
  colorScheme: string;
}

export default function DashboardPage() {
  const [pnlData, setPnlData] = useState<TimeSeriesData[]>([]);
  const [tvlData, setTvlData] = useState<TimeSeriesData[]>([]);
  const [btcDominance, setBtcDominance] = useState<TimeSeriesData[]>([]);
  const [ethBtc, setEthBtc] = useState<TimeSeriesData[]>([]);
  const [fearGreed, setFearGreed] = useState<TimeSeriesData[]>([]);
  const [defiTvl, setDefiTvl] = useState<TimeSeriesData[]>([]);
  const [timeRange, setTimeRange] = useState('1M');

  const kpis: KPIData[] = [
    {
      label: 'Total Bots',
      value: '12',
      change: 8.5,
      icon: FaRobot,
      colorScheme: 'blue',
    },
    {
      label: 'Total PnL',
      value: formatCurrency(4532.18),
      change: 12.3,
      icon: FaDollarSign,
      colorScheme: 'green',
    },
    {
      label: '24h Volume',
      value: formatCurrency(142500),
      change: -3.2,
      icon: FaChartLine,
      colorScheme: 'purple',
    },
    {
      label: 'Active Exchanges',
      value: '3',
      change: 0,
      icon: FaExchangeAlt,
      colorScheme: 'teal',
    },
  ];

  useEffect(() => {
    const days = timeRange === '1D' ? 1 : timeRange === '1W' ? 7 : timeRange === '1M' ? 30 : timeRange === '3M' ? 90 : timeRange === '1Y' ? 365 : 30;

    setPnlData(generateTimeSeriesData(days, 10000, 0.02, 0.003));
    setTvlData(generateTimeSeriesData(days, 50000, 0.015, 0.002));
    setBtcDominance(generateSparklineData(20));
    setEthBtc(generateSparklineData(20));
    setFearGreed(generateSparklineData(20));
    setDefiTvl(generateSparklineData(20));
  }, [timeRange]);

  return (
    <Box>
      <Heading size="lg" mb={6}>
        Dashboard
      </Heading>

      <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6} mb={6}>
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardBody>
              <Flex justify="space-between" align="flex-start">
                <Stat>
                  <StatLabel fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
                    {kpi.label}
                  </StatLabel>
                  <StatNumber fontSize="2xl" mt={2}>
                    {kpi.value}
                  </StatNumber>
                  {kpi.change !== 0 && (
                    <StatHelpText mb={0}>
                      <StatArrow type={kpi.change > 0 ? 'increase' : 'decrease'} />
                      {formatPercentage(Math.abs(kpi.change))}
                    </StatHelpText>
                  )}
                </Stat>
                <Icon
                  as={kpi.icon}
                  boxSize={10}
                  color={`${kpi.colorScheme}.500`}
                  opacity={0.8}
                />
              </Flex>
            </CardBody>
          </Card>
        ))}
      </SimpleGrid>

      <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={6}>
        <Card>
          <CardBody>
            <Flex justify="space-between" align="center" mb={4}>
              <Heading size="md">PnL Curve</Heading>
              <ButtonGroup size="xs" isAttached variant="outline">
                {['1D', '1W', '1M', '3M', '1Y'].map((range) => (
                  <Button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    colorScheme={timeRange === range ? 'teal' : 'gray'}
                    variant={timeRange === range ? 'solid' : 'outline'}
                  >
                    {range}
                  </Button>
                ))}
              </ButtonGroup>
            </Flex>
            <TVChart data={pnlData} type="area" height={300} />
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <Flex justify="space-between" align="center" mb={4}>
              <Heading size="md">TVL Change</Heading>
              <ButtonGroup size="xs" isAttached variant="outline">
                {['1D', '1W', '1M', '3M', '1Y'].map((range) => (
                  <Button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    colorScheme={timeRange === range ? 'teal' : 'gray'}
                    variant={timeRange === range ? 'solid' : 'outline'}
                  >
                    {range}
                  </Button>
                ))}
              </ButtonGroup>
            </Flex>
            <TVChart data={tvlData} type="line" height={300} />
          </CardBody>
        </Card>
      </Grid>

      <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
        <Card>
          <CardBody>
            <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }} mb={2}>
              BTC Dominance
            </Text>
            <Text fontSize="2xl" fontWeight="bold" mb={4}>
              48.2%
            </Text>
            <Box h="60px">
              <TVChart data={btcDominance} type="line" height={60} />
            </Box>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }} mb={2}>
              ETH/BTC Ratio
            </Text>
            <Text fontSize="2xl" fontWeight="bold" mb={4}>
              0.052
            </Text>
            <Box h="60px">
              <TVChart data={ethBtc} type="line" height={60} />
            </Box>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }} mb={2}>
              Fear & Greed Index
            </Text>
            <Flex align="baseline" mb={4}>
              <Text fontSize="2xl" fontWeight="bold" mr={2}>
                62
              </Text>
              <Text fontSize="sm" color="green.500">
                Greed
              </Text>
            </Flex>
            <Box h="60px">
              <TVChart data={fearGreed} type="line" height={60} />
            </Box>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }} mb={2}>
              DeFi TVL
            </Text>
            <Text fontSize="2xl" fontWeight="bold" mb={4}>
              $48.3B
            </Text>
            <Box h="60px">
              <TVChart data={defiTvl} type="line" height={60} />
            </Box>
          </CardBody>
        </Card>
      </SimpleGrid>
    </Box>
  );
}
