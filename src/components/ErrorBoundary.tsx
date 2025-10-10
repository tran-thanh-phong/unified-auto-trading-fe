import { Component, type ReactNode } from 'react';
import { Box, Button, Heading, Text, VStack } from '@chakra-ui/react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box
          minH="100vh"
          display="flex"
          alignItems="center"
          justifyContent="center"
          bg="gray.50"
          _dark={{ bg: 'gray.900' }}
        >
          <VStack spacing={4} textAlign="center" p={8}>
            <Heading size="lg">Something went wrong</Heading>
            <Text color="gray.600" _dark={{ color: 'gray.400' }}>
              {this.state.error?.message || 'An unexpected error occurred'}
            </Text>
            <Button
              colorScheme="teal"
              onClick={() => window.location.reload()}
            >
              Reload page
            </Button>
          </VStack>
        </Box>
      );
    }

    return this.props.children;
  }
}
