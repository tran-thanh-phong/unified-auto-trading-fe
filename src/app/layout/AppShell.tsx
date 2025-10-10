import { Box, Flex, useBreakpointValue } from '@chakra-ui/react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import Breadcrumbs from './Breadcrumbs';
import { useUIStore } from '../../store/uiStore';

export default function AppShell() {
  const { sidebarCollapsed } = useUIStore();
  const isMobile = useBreakpointValue({ base: true, md: false });

  const sidebarWidth = isMobile ? 0 : sidebarCollapsed ? '60px' : '240px';

  return (
    <Flex h="100vh" overflow="hidden">
      <Sidebar />

      <Box
        flex="1"
        ml={sidebarWidth}
        transition="margin-left 0.2s"
        display="flex"
        flexDirection="column"
        overflow="hidden"
      >
        <Header />

        <Box
          as="main"
          flex="1"
          overflow="auto"
          bg="gray.50"
          _dark={{ bg: 'gray.900' }}
        >
          <Box maxW="1400px" mx="auto" p={6}>
            <Breadcrumbs />
            <Outlet />
          </Box>
        </Box>
      </Box>
    </Flex>
  );
}
