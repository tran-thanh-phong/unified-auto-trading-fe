import {
  Flex,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
  Avatar,
  Badge,
  Icon,
  Text,
  useColorMode,
  Box,
} from '@chakra-ui/react';
import { MdSearch, MdNotifications, MdLightMode, MdDarkMode, MdPerson, MdLogout, MdSettings } from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export default function Header() {
  const { user, signOut } = useAuth();
  const { colorMode, toggleColorMode } = useColorMode();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth/sign-in');
  };

  return (
    <Flex
      as="header"
      h="16"
      px={6}
      alignItems="center"
      justifyContent="space-between"
      borderBottom="1px"
      borderColor="gray.200"
      bg="white"
      _dark={{ borderColor: 'gray.700', bg: 'gray.800' }}
      position="sticky"
      top={0}
      zIndex={5}
    >
      <InputGroup maxW="400px" display={{ base: 'none', md: 'block' }}>
        <InputLeftElement pointerEvents="none">
          <Icon as={MdSearch} color="gray.400" />
        </InputLeftElement>
        <Input
          placeholder="Search..."
          bg="gray.50"
          _dark={{ bg: 'gray.700' }}
          border="none"
          _placeholder={{ color: 'gray.500' }}
        />
      </InputGroup>

      <Flex alignItems="center" gap={2}>
        <IconButton
          aria-label="Toggle theme"
          icon={<Icon as={colorMode === 'light' ? MdDarkMode : MdLightMode} />}
          variant="ghost"
          onClick={toggleColorMode}
        />

        <Box position="relative">
          <IconButton
            aria-label="Notifications"
            icon={<Icon as={MdNotifications} />}
            variant="ghost"
          />
          <Badge
            position="absolute"
            top="0"
            right="0"
            colorScheme="red"
            borderRadius="full"
            fontSize="xs"
          >
            3
          </Badge>
        </Box>

        <Menu>
          <MenuButton>
            <Flex alignItems="center" gap={2} cursor="pointer">
              <Avatar size="sm" name={user?.email} bg="teal.500" />
              <Text fontSize="sm" display={{ base: 'none', md: 'block' }}>
                {user?.email?.split('@')[0]}
              </Text>
            </Flex>
          </MenuButton>
          <MenuList>
            <MenuItem icon={<Icon as={MdPerson} />} onClick={() => navigate('/settings')}>
              Profile
            </MenuItem>
            <MenuItem icon={<Icon as={MdSettings} />} onClick={() => navigate('/settings')}>
              Settings
            </MenuItem>
            <MenuDivider />
            <MenuItem icon={<Icon as={MdLogout} />} onClick={handleSignOut}>
              Sign out
            </MenuItem>
          </MenuList>
        </Menu>
      </Flex>
    </Flex>
  );
}
