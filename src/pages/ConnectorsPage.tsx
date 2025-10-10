import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Heading,
  SimpleGrid,
  Card,
  CardBody,
  Text,
  Badge,
  IconButton,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  FormControl,
  FormLabel,
  Input,
  Select,
  Stack,
  useDisclosure,
  useToast,
  Flex,
  Icon,
  InputGroup,
  InputRightElement,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
} from '@chakra-ui/react';
import { MdAdd, MdVisibility, MdVisibilityOff, MdDelete, MdMoreVert, MdCheckCircle, MdError } from 'react-icons/md';
import { SiBinance, SiCoinbase } from 'react-icons/si';
import { useConnectorsStore } from '../store/connectorsStore';
import { format } from 'date-fns';

export default function ConnectorsPage() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { connectors, loading, fetchConnectors, addConnector, deleteConnector, testConnection } =
    useConnectorsStore();
  const toast = useToast();

  const [showApiKey, setShowApiKey] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [testing, setTesting] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    label: '',
    exchange: 'binance' as 'binance' | 'bybit' | 'coinbase',
    api_key: '',
    api_secret: '',
  });

  useEffect(() => {
    fetchConnectors();
  }, [fetchConnectors]);

  const handleSubmit = async () => {
    if (!formData.label || !formData.api_key || !formData.api_secret) {
      toast({
        title: 'Please fill in all fields',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    try {
      await addConnector(formData);

      toast({
        title: 'Connector added successfully',
        status: 'success',
        duration: 3000,
      });

      setFormData({
        label: '',
        exchange: 'binance',
        api_key: '',
        api_secret: '',
      });

      onClose();
    } catch (error) {
      toast({
        title: 'Failed to add connector',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteConnector(id);
      toast({
        title: 'Connector removed',
        status: 'success',
        duration: 2000,
      });
    } catch (error) {
      toast({
        title: 'Failed to remove connector',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleTestConnection = async (id: string) => {
    setTesting(id);
    const success = await testConnection(id);
    setTesting(null);

    toast({
      title: success ? 'Connection successful' : 'Connection failed',
      status: success ? 'success' : 'error',
      duration: 3000,
    });
  };

  const getExchangeIcon = (exchange: string) => {
    switch (exchange) {
      case 'binance':
        return SiBinance;
      case 'coinbase':
        return SiCoinbase;
      default:
        return SiBinance;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'green';
      case 'error':
        return 'red';
      default:
        return 'gray';
    }
  };

  const maskApiKey = (key: string) => {
    if (key.length <= 8) return key;
    return `${key.slice(0, 4)}...${key.slice(-4)}`;
  };

  return (
    <Box>
      <Flex justify="space-between" align="center" mb={6}>
        <Heading size="lg">Connectors</Heading>
        <Button leftIcon={<Icon as={MdAdd} />} colorScheme="teal" onClick={onOpen}>
          Add Connector
        </Button>
      </Flex>

      {connectors.length === 0 ? (
        <Card>
          <CardBody textAlign="center" py={10}>
            <Text color="gray.500" mb={4}>
              No connectors configured
            </Text>
            <Button colorScheme="teal" onClick={onOpen}>
              Add your first connector
            </Button>
          </CardBody>
        </Card>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          {connectors.map((connector) => (
            <Card key={connector.id}>
              <CardBody>
                <Flex justify="space-between" align="flex-start" mb={4}>
                  <Flex align="center" gap={3}>
                    <Icon
                      as={getExchangeIcon(connector.exchange)}
                      boxSize={8}
                      color="teal.500"
                    />
                    <Box>
                      <Text fontWeight="bold">{connector.label}</Text>
                      <Text fontSize="sm" color="gray.500" textTransform="capitalize">
                        {connector.exchange}
                      </Text>
                    </Box>
                  </Flex>
                  <Menu>
                    <MenuButton
                      as={IconButton}
                      aria-label="Options"
                      icon={<Icon as={MdMoreVert} />}
                      variant="ghost"
                      size="sm"
                    />
                    <MenuList>
                      <MenuItem
                        icon={<Icon as={MdDelete} />}
                        color="red.500"
                        onClick={() => handleDelete(connector.id)}
                      >
                        Remove
                      </MenuItem>
                    </MenuList>
                  </Menu>
                </Flex>

                <Stack spacing={2} mb={4}>
                  <Flex align="center" gap={2}>
                    <Badge colorScheme={getStatusColor(connector.status)}>
                      {connector.status}
                    </Badge>
                    {connector.status === 'connected' && (
                      <Icon as={MdCheckCircle} color="green.500" />
                    )}
                    {connector.status === 'error' && (
                      <Icon as={MdError} color="red.500" />
                    )}
                  </Flex>

                  <Text fontSize="xs" color="gray.500" fontFamily="mono">
                    {maskApiKey(connector.api_key)}
                  </Text>

                  {connector.last_used && (
                    <Text fontSize="xs" color="gray.500">
                      Last used {format(new Date(connector.last_used), 'MMM dd, yyyy HH:mm')}
                    </Text>
                  )}
                </Stack>

                <Button
                  size="sm"
                  width="full"
                  variant="outline"
                  onClick={() => handleTestConnection(connector.id)}
                  isLoading={testing === connector.id}
                >
                  Test Connection
                </Button>
              </CardBody>
            </Card>
          ))}
        </SimpleGrid>
      )}

      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Add Connector</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={4}>
              <FormControl isRequired>
                <FormLabel>Label</FormLabel>
                <Input
                  placeholder="My Binance Account"
                  value={formData.label}
                  onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Exchange</FormLabel>
                <Select
                  value={formData.exchange}
                  onChange={(e) =>
                    setFormData({ ...formData, exchange: e.target.value as any })
                  }
                >
                  <option value="binance">Binance</option>
                  <option value="bybit">Bybit</option>
                  <option value="coinbase">Coinbase</option>
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>API Key</FormLabel>
                <InputGroup>
                  <Input
                    type={showApiKey ? 'text' : 'password'}
                    placeholder="Enter API key"
                    value={formData.api_key}
                    onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                    fontFamily="mono"
                  />
                  <InputRightElement>
                    <IconButton
                      aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
                      icon={<Icon as={showApiKey ? MdVisibilityOff : MdVisibility} />}
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowApiKey(!showApiKey)}
                    />
                  </InputRightElement>
                </InputGroup>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>API Secret</FormLabel>
                <InputGroup>
                  <Input
                    type={showSecret ? 'text' : 'password'}
                    placeholder="Enter API secret"
                    value={formData.api_secret}
                    onChange={(e) => setFormData({ ...formData, api_secret: e.target.value })}
                    fontFamily="mono"
                  />
                  <InputRightElement>
                    <IconButton
                      aria-label={showSecret ? 'Hide secret' : 'Show secret'}
                      icon={<Icon as={showSecret ? MdVisibilityOff : MdVisibility} />}
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowSecret(!showSecret)}
                    />
                  </InputRightElement>
                </InputGroup>
              </FormControl>
            </Stack>
          </ModalBody>

          <ModalFooter>
            <Button variant="outline" mr={3} onClick={onClose}>
              Cancel
            </Button>
            <Button colorScheme="teal" onClick={handleSubmit} isLoading={loading}>
              Add Connector
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}
