import {
  Box,
  Flex,
  Icon,
  IconButton,
  Text,
  VStack,
  Tooltip,
  Drawer,
  DrawerContent,
  DrawerOverlay,
  useBreakpointValue,
  useDisclosure,
} from '@chakra-ui/react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  MdDashboard,
  MdSmartToy,
  MdLightbulb,
  MdLink,
  MdScience,
  MdSettings,
  MdMenu,
  MdChevronLeft,
  MdChevronRight,
} from 'react-icons/md';
import { useUIStore } from '../../store/uiStore';
import { useEffect } from 'react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: MdDashboard },
  { path: '/bots', label: 'Bots', icon: MdSmartToy },
  { path: '/strategies', label: 'Strategies', icon: MdLightbulb },
  { path: '/connectors', label: 'Connectors', icon: MdLink },
  { path: '/backtest', label: 'Backtest', icon: MdScience },
  { path: '/settings', label: 'Settings', icon: MdSettings },
];

function SidebarContent({ collapsed }: { collapsed: boolean }) {
  const location = useLocation();
  const { toggleSidebar } = useUIStore();

  return (
    <Flex
      direction="column"
      h="full"
      bg="white"
      borderRight="1px"
      borderColor="gray.200"
      _dark={{ bg: 'gray.800', borderColor: 'gray.700' }}
    >
      <Flex
        h="16"
        alignItems="center"
        justifyContent="space-between"
        px={collapsed ? 2 : 4}
        borderBottom="1px"
        borderColor="gray.200"
        _dark={{ borderColor: 'gray.700' }}
      >
        {!collapsed && (
          <Text fontSize="xl" fontWeight="bold" color="teal.500">
            AutoTrade
          </Text>
        )}
        <IconButton
          aria-label="Toggle sidebar"
          icon={<Icon as={collapsed ? MdChevronRight : MdChevronLeft} />}
          variant="ghost"
          onClick={toggleSidebar}
          size="sm"
        />
      </Flex>

      <VStack spacing={1} align="stretch" p={2} flex="1">
        {navItems.map((item) => {
          const isActive =
            item.path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.path);

          const linkContent = (
            <Flex
              as={NavLink}
              to={item.path}
              align="center"
              px={collapsed ? 2 : 4}
              py={3}
              borderRadius="md"
              cursor="pointer"
              bg={isActive ? 'teal.500' : 'transparent'}
              color={isActive ? 'white' : 'gray.700'}
              _dark={{
                color: isActive ? 'white' : 'gray.300',
              }}
              _hover={{
                bg: isActive ? 'teal.600' : 'gray.100',
                _dark: {
                  bg: isActive ? 'teal.600' : 'gray.700',
                },
              }}
              transition="all 0.2s"
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              justifyContent={collapsed ? 'center' : 'flex-start'}
            >
              <Icon as={item.icon} boxSize={5} />
              {!collapsed && (
                <Text ml={3} fontSize="sm" fontWeight="medium">
                  {item.label}
                </Text>
              )}
            </Flex>
          );

          if (collapsed) {
            return (
              <Tooltip key={item.path} label={item.label} placement="right">
                {linkContent}
              </Tooltip>
            );
          }

          return <Box key={item.path}>{linkContent}</Box>;
        })}
      </VStack>
    </Flex>
  );
}

export default function Sidebar() {
  const { sidebarCollapsed } = useUIStore();
  const isMobile = useBreakpointValue({ base: true, md: false });
  const { isOpen, onOpen, onClose } = useDisclosure();

  useEffect(() => {
    if (isMobile) {
      onClose();
    }
  }, [isMobile, onClose]);

  if (isMobile) {
    return (
      <>
        <IconButton
          aria-label="Open menu"
          icon={<Icon as={MdMenu} />}
          onClick={onOpen}
          position="fixed"
          top={4}
          left={4}
          zIndex={20}
          colorScheme="teal"
        />
        <Drawer isOpen={isOpen} placement="left" onClose={onClose}>
          <DrawerOverlay />
          <DrawerContent>
            <SidebarContent collapsed={false} />
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  return (
    <Box
      position="fixed"
      left={0}
      top={0}
      h="full"
      w={sidebarCollapsed ? '60px' : '240px'}
      transition="width 0.2s"
      zIndex={10}
    >
      <SidebarContent collapsed={sidebarCollapsed} />
    </Box>
  );
}
