import { useState } from 'react';
import {
  Box,
  Button,
  Container,
  FormControl,
  FormLabel,
  Input,
  Stack,
  Heading,
  Text,
  useToast,
  Link as ChakraLink,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Card,
  CardBody,
} from '@chakra-ui/react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function SignInPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const { signIn, signInWithMagicLink } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await signIn(email, password);

      if (error) {
        toast({
          title: 'Sign in failed',
          description: error.message,
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } else {
        navigate('/');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await signInWithMagicLink(email);

      if (error) {
        toast({
          title: 'Error',
          description: error.message,
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } else {
        setMagicLinkSent(true);
        toast({
          title: 'Check your email',
          description: 'We sent you a magic link to sign in.',
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box minH="100vh" display="flex" alignItems="center" bg="gray.50" _dark={{ bg: 'gray.900' }}>
      <Container maxW="md">
        <Card>
          <CardBody>
            <Stack spacing={6}>
              <Stack spacing={2} textAlign="center">
                <Heading size="lg">Welcome back</Heading>
                <Text color="gray.600" _dark={{ color: 'gray.400' }}>
                  Sign in to your account
                </Text>
              </Stack>

              <Tabs variant="enclosed" colorScheme="teal">
                <TabList>
                  <Tab>Email & Password</Tab>
                  <Tab>Magic Link</Tab>
                </TabList>

                <TabPanels>
                  <TabPanel px={0}>
                    <form onSubmit={handleEmailSignIn}>
                      <Stack spacing={4}>
                        <FormControl isRequired>
                          <FormLabel>Email</FormLabel>
                          <Input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            autoComplete="email"
                          />
                        </FormControl>

                        <FormControl isRequired>
                          <FormLabel>Password</FormLabel>
                          <Input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            autoComplete="current-password"
                          />
                        </FormControl>

                        <Button
                          type="submit"
                          colorScheme="teal"
                          width="full"
                          isLoading={loading}
                        >
                          Sign in
                        </Button>

                        <Text fontSize="sm" textAlign="center">
                          <ChakraLink as={Link} to="/auth/reset-password" color="teal.500">
                            Forgot password?
                          </ChakraLink>
                        </Text>
                      </Stack>
                    </form>
                  </TabPanel>

                  <TabPanel px={0}>
                    <form onSubmit={handleMagicLink}>
                      <Stack spacing={4}>
                        {!magicLinkSent ? (
                          <>
                            <FormControl isRequired>
                              <FormLabel>Email</FormLabel>
                              <Input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                autoComplete="email"
                              />
                            </FormControl>

                            <Button
                              type="submit"
                              colorScheme="teal"
                              width="full"
                              isLoading={loading}
                            >
                              Send magic link
                            </Button>
                          </>
                        ) : (
                          <Box
                            p={4}
                            borderRadius="md"
                            bg="teal.50"
                            _dark={{ bg: 'teal.900' }}
                            textAlign="center"
                          >
                            <Text>
                              Check your email for a magic link to sign in.
                            </Text>
                          </Box>
                        )}
                      </Stack>
                    </form>
                  </TabPanel>
                </TabPanels>
              </Tabs>

              <Text fontSize="sm" textAlign="center">
                Don't have an account?{' '}
                <ChakraLink as={Link} to="/auth/sign-up" color="teal.500" fontWeight="medium">
                  Sign up
                </ChakraLink>
              </Text>
            </Stack>
          </CardBody>
        </Card>
      </Container>
    </Box>
  );
}
