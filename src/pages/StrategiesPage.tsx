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
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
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
  Textarea,
  Stack,
  useDisclosure,
  useToast,
  Flex,
  Icon,
} from '@chakra-ui/react';
import { MdAdd, MdMoreVert, MdEdit, MdContentCopy, MdDelete } from 'react-icons/md';
import { useStrategiesStore } from '../store/strategiesStore';
import { format } from 'date-fns';

export default function StrategiesPage() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { strategies, loading, fetchStrategies, addStrategy, deleteStrategy } = useStrategiesStore();
  const toast = useToast();

  const [formData, setFormData] = useState({
    name: '',
    engine: 'javascript' as 'pinescript' | 'python' | 'javascript',
    description: '',
    parameters: '{}',
  });

  useEffect(() => {
    fetchStrategies();
  }, [fetchStrategies]);

  const handleSubmit = async () => {
    if (!formData.name) {
      toast({
        title: 'Please enter a strategy name',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    try {
      JSON.parse(formData.parameters);
    } catch {
      toast({
        title: 'Invalid JSON parameters',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    try {
      await addStrategy({
        ...formData,
        parameters: JSON.parse(formData.parameters),
        status: 'active',
      });

      toast({
        title: 'Strategy created successfully',
        status: 'success',
        duration: 3000,
      });

      setFormData({
        name: '',
        engine: 'javascript',
        description: '',
        parameters: '{}',
      });

      onClose();
    } catch (error) {
      toast({
        title: 'Failed to create strategy',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteStrategy(id);
      toast({
        title: 'Strategy deleted successfully',
        status: 'success',
        duration: 2000,
      });
    } catch (error) {
      toast({
        title: 'Failed to delete strategy',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const getEngineColor = (engine: string) => {
    switch (engine) {
      case 'pinescript':
        return 'blue';
      case 'python':
        return 'green';
      default:
        return 'yellow';
    }
  };

  return (
    <Box>
      <Flex justify="space-between" align="center" mb={6}>
        <Heading size="lg">Strategies</Heading>
        <Button leftIcon={<Icon as={MdAdd} />} colorScheme="teal" onClick={onOpen}>
          New Strategy
        </Button>
      </Flex>

      {strategies.length === 0 ? (
        <Card>
          <CardBody textAlign="center" py={10}>
            <Text color="gray.500" mb={4}>
              No strategies yet
            </Text>
            <Button colorScheme="teal" onClick={onOpen}>
              Create your first strategy
            </Button>
          </CardBody>
        </Card>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          {strategies.map((strategy) => (
            <Card key={strategy.id}>
              <CardBody>
                <Flex justify="space-between" align="flex-start" mb={3}>
                  <Box>
                    <Heading size="sm" mb={2}>
                      {strategy.name}
                    </Heading>
                    <Badge colorScheme={getEngineColor(strategy.engine)}>
                      {strategy.engine}
                    </Badge>
                  </Box>
                  <Menu>
                    <MenuButton
                      as={IconButton}
                      aria-label="Options"
                      icon={<Icon as={MdMoreVert} />}
                      variant="ghost"
                      size="sm"
                    />
                    <MenuList>
                      <MenuItem icon={<Icon as={MdEdit} />}>Edit</MenuItem>
                      <MenuItem icon={<Icon as={MdContentCopy} />}>Duplicate</MenuItem>
                      <MenuItem
                        icon={<Icon as={MdDelete} />}
                        color="red.500"
                        onClick={() => handleDelete(strategy.id)}
                      >
                        Delete
                      </MenuItem>
                    </MenuList>
                  </Menu>
                </Flex>

                <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }} mb={3}>
                  {strategy.description || 'No description'}
                </Text>

                <Text fontSize="xs" color="gray.500">
                  Updated {format(new Date(strategy.updated_at), 'MMM dd, yyyy')}
                </Text>
              </CardBody>
            </Card>
          ))}
        </SimpleGrid>
      )}

      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Create New Strategy</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={4}>
              <FormControl isRequired>
                <FormLabel>Strategy Name</FormLabel>
                <Input
                  placeholder="Moving Average Crossover"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Engine</FormLabel>
                <Select
                  value={formData.engine}
                  onChange={(e) =>
                    setFormData({ ...formData, engine: e.target.value as any })
                  }
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="pinescript">Pine Script</option>
                </Select>
              </FormControl>

              <FormControl>
                <FormLabel>Description</FormLabel>
                <Textarea
                  placeholder="Describe your strategy..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </FormControl>

              <FormControl>
                <FormLabel>Parameters (JSON)</FormLabel>
                <Textarea
                  placeholder='{"period": 14, "threshold": 30}'
                  value={formData.parameters}
                  onChange={(e) => setFormData({ ...formData, parameters: e.target.value })}
                  fontFamily="mono"
                  rows={5}
                />
              </FormControl>
            </Stack>
          </ModalBody>

          <ModalFooter>
            <Button variant="outline" mr={3} onClick={onClose}>
              Cancel
            </Button>
            <Button colorScheme="teal" onClick={handleSubmit} isLoading={loading}>
              Create Strategy
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}
