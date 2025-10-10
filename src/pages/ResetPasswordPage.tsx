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
} from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const { resetPassword } = useAuth();
  const toast = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await resetPassword(email);

      if (error) {
        toast({
          title: 'Error',
          description: error.message,
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } else {
        setEmailSent(true);
        toast({
          title: 'Check your email',
          description: 'We sent you a password reset link.',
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
                <Heading size="lg">Reset password</Heading>
                <Text color="gray.600" _dark={{ color: 'gray.400' }}>
                  Enter your email to receive a reset link
                </Text>
              </Stack>

              {!emailSent ? (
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

                    <Button
                      type="submit"
                      colorScheme="teal"
                      width="full"
                      isLoading={loading}
                    >
                      Send reset link
                    </Button>
                  </Stack>
                </form>
              ) : (
                <Box
                  p={4}
                  borderRadius="md"
                  bg="teal.50"
                  _dark={{ bg: 'teal.900' }}
                  textAlign="center"
                >
                  <Text>
                    Check your email for a link to reset your password.
                  </Text>
                </Box>
              )}

              <Text fontSize="sm" textAlign="center">
                <ChakraLink as={Link} to="/auth/sign-in" color="teal.500">
                  Back to sign in
                </ChakraLink>
              </Text>
            </Stack>
          </CardBody>
        </Card>
      </Container>
    </Box>
  );
}
