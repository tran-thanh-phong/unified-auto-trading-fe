import { Breadcrumb, BreadcrumbItem, BreadcrumbLink } from '@chakra-ui/react';
import { Link, useLocation } from 'react-router-dom';
import { MdChevronRight } from 'react-icons/md';

const routeLabels: Record<string, string> = {
  '': 'Dashboard',
  'bots': 'Bots',
  'strategies': 'Strategies',
  'connectors': 'Connectors',
  'backtest': 'Backtest',
  'settings': 'Settings',
  'profile': 'Profile',
  'security': 'Security',
  'appearance': 'Appearance',
  'notifications': 'Notifications',
};

export default function Breadcrumbs() {
  const location = useLocation();
  const pathSegments = location.pathname.split('/').filter(Boolean);

  if (pathSegments.length === 0) {
    return null;
  }

  return (
    <Breadcrumb
      spacing={2}
      separator={<MdChevronRight />}
      mb={4}
      fontSize="sm"
      color="gray.600"
      _dark={{ color: 'gray.400' }}
    >
      <BreadcrumbItem>
        <BreadcrumbLink as={Link} href="/">
          Dashboard
        </BreadcrumbLink>
      </BreadcrumbItem>

      {pathSegments.map((segment, index) => {
        const path = `/${pathSegments.slice(0, index + 1).join('/')}`;
        const label = routeLabels[segment] || segment;
        const isLast = index === pathSegments.length - 1;

        return (
          <BreadcrumbItem key={path}>
            {isLast ? (
              <BreadcrumbLink>{label}</BreadcrumbLink>
            ) : (
              <BreadcrumbLink as={Link} href={path}>
                {label}
              </BreadcrumbLink>
            )}
          </BreadcrumbItem>
        );
      })}
    </Breadcrumb>
  );
}
