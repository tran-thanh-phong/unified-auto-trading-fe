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
  Card,
  CardBody,
  FormErrorMessage,
} from '@chakra-ui/react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function SignUpPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const passwordsMatch = password === confirmPassword;
  const isPasswordValid = password.length >= 6;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!passwordsMatch) {
      toast({
        title: 'Passwords do not match',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (!isPasswordValid) {
      toast({
        title: 'Password must be at least 6 characters',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await signUp(email, password);

      if (error) {
        toast({
          title: 'Sign up failed',
          description: error.message,
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } else {
        toast({
          title: 'Account created',
          description: 'You can now sign in with your credentials.',
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        navigate('/auth/sign-in');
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
                <Heading size="lg">Create an account</Heading>
                <Text color="gray.600" _dark={{ color: 'gray.400' }}>
                  Get started with your trading bot
                </Text>
              </Stack>

              <form onSubmit={handleSubmit}>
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

                  <FormControl isRequired isInvalid={password.length > 0 && !isPasswordValid}>
                    <FormLabel>Password</FormLabel>
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="new-password"
                    />
                    <FormErrorMessage>
                      Password must be at least 6 characters
                    </FormErrorMessage>
                  </FormControl>

                  <FormControl
                    isRequired
                    isInvalid={confirmPassword.length > 0 && !passwordsMatch}
                  >
                    <FormLabel>Confirm Password</FormLabel>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="new-password"
                    />
                    <FormErrorMessage>Passwords do not match</FormErrorMessage>
                  </FormControl>

                  <Button
                    type="submit"
                    colorScheme="teal"
                    width="full"
                    isLoading={loading}
                  >
                    Create account
                  </Button>
                </Stack>
              </form>

              <Text fontSize="sm" textAlign="center">
                Already have an account?{' '}
                <ChakraLink as={Link} to="/auth/sign-in" color="teal.500" fontWeight="medium">
                  Sign in
                </ChakraLink>
              </Text>
            </Stack>
          </CardBody>
        </Card>
      </Container>
    </Box>
  );
}
