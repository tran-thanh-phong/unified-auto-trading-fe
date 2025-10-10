import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  IconButton,
  useDisclosure,
  Drawer,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  FormControl,
  FormLabel,
  Input,
  Select,
  Stack,
  useToast,
  Card,
  CardBody,
  Text,
  Flex,
  InputGroup,
  InputLeftElement,
  Icon,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
} from '@chakra-ui/react';
import { MdAdd, MdSearch, MdMoreVert, MdEdit, MdPlayArrow, MdStop, MdDelete } from 'react-icons/md';
import { useBotsStore } from '../store/botsStore';
import { useStrategiesStore } from '../store/strategiesStore';
import { formatCurrency, formatPercentage } from '../utils/mockData';
import { useRef } from 'react';

export default function BotsPage() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [searchQuery, setSearchQuery] = useState('');
  const [botToDelete, setBotToDelete] = useState<string | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const { bots, loading, fetchBots, addBot, updateBot, deleteBot } = useBotsStore();
  const { strategies, fetchStrategies } = useStrategiesStore();
  const toast = useToast();

  const [formData, setFormData] = useState({
    name: '',
    mode: 'paper' as 'live' | 'paper' | 'backtest',
    strategy_id: '',
    pair: 'BTC/USDT',
    budget: 1000,
  });

  useEffect(() => {
    fetchBots();
    fetchStrategies();
  }, [fetchBots, fetchStrategies]);

  const handleSubmit = async () => {
    if (!formData.name || !formData.strategy_id) {
      toast({
        title: 'Please fill in all required fields',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    try {
      await addBot({
        name: formData.name,
        mode: formData.mode,
        strategy_id: formData.strategy_id,
        pair: formData.pair,
        budget: formData.budget,
        status: 'stopped',
        connector_id: null,
      } as any);

      toast({
        title: 'Bot created successfully',
        status: 'success',
        duration: 3000,
      });

      setFormData({
        name: '',
        mode: 'paper',
        strategy_id: '',
        pair: 'BTC/USDT',
        budget: 1000,
      });

      onClose();
    } catch (error) {
      toast({
        title: 'Failed to create bot',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';
    try {
      await updateBot(id, { status: newStatus });
      toast({
        title: `Bot ${newStatus === 'active' ? 'started' : 'paused'}`,
        status: 'success',
        duration: 2000,
      });
    } catch (error) {
      toast({
        title: 'Failed to update bot',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleDelete = async () => {
    if (!botToDelete) return;

    try {
      await deleteBot(botToDelete);
      toast({
        title: 'Bot deleted successfully',
        status: 'success',
        duration: 2000,
      });
    } catch (error) {
      toast({
        title: 'Failed to delete bot',
        status: 'error',
        duration: 3000,
      });
    } finally {
      setBotToDelete(null);
    }
  };

  const filteredBots = bots.filter(
    (bot) =>
      bot.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bot.pair.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'green';
      case 'paused':
        return 'yellow';
      default:
        return 'gray';
    }
  };

  return (
    <Box>
      <Flex justify="space-between" align="center" mb={6}>
        <Heading size="lg">Bots</Heading>
        <Button leftIcon={<Icon as={MdAdd} />} colorScheme="teal" onClick={onOpen}>
          Create Bot
        </Button>
      </Flex>

      <Card mb={6}>
        <CardBody>
          <InputGroup>
            <InputLeftElement>
              <Icon as={MdSearch} color="gray.400" />
            </InputLeftElement>
            <Input
              placeholder="Search bots..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </InputGroup>
        </CardBody>
      </Card>

      <Card>
        <CardBody p={0}>
          {filteredBots.length === 0 ? (
            <Box textAlign="center" py={10}>
              <Text color="gray.500" mb={4}>
                No bots found
              </Text>
              <Button colorScheme="teal" onClick={onOpen}>
                Create your first bot
              </Button>
            </Box>
          ) : (
            <Box overflowX="auto">
              <Table variant="simple">
                <Thead>
                  <Tr>
                    <Th>Name</Th>
                    <Th>Status</Th>
                    <Th>Strategy</Th>
                    <Th>Pair</Th>
                    <Th>Mode</Th>
                    <Th isNumeric>PnL</Th>
                    <Th>Actions</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {filteredBots.map((bot) => (
                    <Tr key={bot.id}>
                      <Td fontWeight="medium">{bot.name}</Td>
                      <Td>
                        <Badge colorScheme={getStatusColor(bot.status)}>
                          {bot.status}
                        </Badge>
                      </Td>
                      <Td>{bot.strategy_name || 'N/A'}</Td>
                      <Td>{bot.pair}</Td>
                      <Td>
                        <Badge variant="outline">{bot.mode}</Badge>
                      </Td>
                      <Td isNumeric>
                        <Text
                          color={bot.pnl >= 0 ? 'green.500' : 'red.500'}
                          fontWeight="medium"
                        >
                          {formatCurrency(bot.pnl)}
                        </Text>
                        <Text fontSize="xs" color="gray.500">
                          {formatPercentage(bot.pnl_percentage)}
                        </Text>
                      </Td>
                      <Td>
                        <Flex gap={2}>
                          <IconButton
                            aria-label={bot.status === 'active' ? 'Pause bot' : 'Start bot'}
                            icon={<Icon as={bot.status === 'active' ? MdStop : MdPlayArrow} />}
                            size="sm"
                            variant="ghost"
                            onClick={() => handleToggleStatus(bot.id, bot.status)}
                          />
                          <Menu>
                            <MenuButton
                              as={IconButton}
                              aria-label="More options"
                              icon={<Icon as={MdMoreVert} />}
                              size="sm"
                              variant="ghost"
                            />
                            <MenuList>
                              <MenuItem icon={<Icon as={MdEdit} />}>
                                Edit
                              </MenuItem>
                              <MenuItem
                                icon={<Icon as={MdDelete} />}
                                color="red.500"
                                onClick={() => setBotToDelete(bot.id)}
                              >
                                Delete
                              </MenuItem>
                            </MenuList>
                          </Menu>
                        </Flex>
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </Box>
          )}
        </CardBody>
      </Card>

      <Drawer isOpen={isOpen} placement="right" onClose={onClose} size="md">
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader>Create New Bot</DrawerHeader>

          <DrawerBody>
            <Stack spacing={4}>
              <FormControl isRequired>
                <FormLabel>Bot Name</FormLabel>
                <Input
                  placeholder="My Trading Bot"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Mode</FormLabel>
                <Select
                  value={formData.mode}
                  onChange={(e) =>
                    setFormData({ ...formData, mode: e.target.value as any })
                  }
                >
                  <option value="paper">Paper Trading</option>
                  <option value="live">Live Trading</option>
                  <option value="backtest">Backtest</option>
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Strategy</FormLabel>
                <Select
                  placeholder="Select strategy"
                  value={formData.strategy_id}
                  onChange={(e) =>
                    setFormData({ ...formData, strategy_id: e.target.value })
                  }
                >
                  {strategies.map((strategy) => (
                    <option key={strategy.id} value={strategy.id}>
                      {strategy.name}
                    </option>
                  ))}
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Trading Pair</FormLabel>
                <Input
                  placeholder="BTC/USDT"
                  value={formData.pair}
                  onChange={(e) => setFormData({ ...formData, pair: e.target.value })}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Budget ($)</FormLabel>
                <Input
                  type="number"
                  placeholder="1000"
                  value={formData.budget}
                  onChange={(e) =>
                    setFormData({ ...formData, budget: Number(e.target.value) })
                  }
                />
              </FormControl>
            </Stack>
          </DrawerBody>

          <DrawerFooter>
            <Button variant="outline" mr={3} onClick={onClose}>
              Cancel
            </Button>
            <Button colorScheme="teal" onClick={handleSubmit} isLoading={loading}>
              Create Bot
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <AlertDialog
        isOpen={botToDelete !== null}
        leastDestructiveRef={cancelRef}
        onClose={() => setBotToDelete(null)}
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader>Delete Bot</AlertDialogHeader>
            <AlertDialogBody>
              Are you sure? This action cannot be undone.
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={() => setBotToDelete(null)}>
                Cancel
              </Button>
              <Button colorScheme="red" onClick={handleDelete} ml={3}>
                Delete
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Box>
  );
}
