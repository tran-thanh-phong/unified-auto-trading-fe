import {
  Box,
  Button,
  Card,
  CardBody,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Select,
  Stack,
  Switch,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  useToast,
  Divider,
  useColorMode,
} from '@chakra-ui/react';
import { useAuth } from '../hooks/useAuth';
import { useState } from 'react';

export default function SettingsPage() {
  const { user } = useAuth();
  const { colorMode, setColorMode } = useColorMode();
  const toast = useToast();

  const [profileData, setProfileData] = useState({
    display_name: '',
    email: user?.email || '',
    timezone: 'UTC',
  });

  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: '',
  });

  const [notifications, setNotifications] = useState({
    email: true,
    botAlerts: true,
    tradeExecution: true,
    priceAlerts: false,
    systemUpdates: true,
    marketing: false,
  });

  const handleProfileSave = () => {
    toast({
      title: 'Profile updated',
      status: 'success',
      duration: 3000,
    });
  };

  const handlePasswordChange = () => {
    if (passwordData.new !== passwordData.confirm) {
      toast({
        title: 'Passwords do not match',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    toast({
      title: 'Password updated',
      status: 'success',
      duration: 3000,
    });

    setPasswordData({ current: '', new: '', confirm: '' });
  };

  const handleNotificationsSave = () => {
    toast({
      title: 'Notification preferences saved',
      status: 'success',
      duration: 3000,
    });
  };

  return (
    <Box>
      <Heading size="lg" mb={6}>
        Settings
      </Heading>

      <Tabs colorScheme="teal">
        <TabList>
          <Tab>Profile</Tab>
          <Tab>Security</Tab>
          <Tab>Appearance</Tab>
          <Tab>Notifications</Tab>
        </TabList>

        <TabPanels>
          <TabPanel px={0}>
            <Card>
              <CardBody>
                <Stack spacing={4}>
                  <FormControl>
                    <FormLabel>Display Name</FormLabel>
                    <Input
                      placeholder="Your name"
                      value={profileData.display_name}
                      onChange={(e) =>
                        setProfileData({ ...profileData, display_name: e.target.value })
                      }
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Email</FormLabel>
                    <Input value={profileData.email} isReadOnly bg="gray.50" _dark={{ bg: 'gray.800' }} />
                    <Text fontSize="xs" color="gray.500" mt={1}>
                      Contact support to change your email
                    </Text>
                  </FormControl>

                  <FormControl>
                    <FormLabel>Timezone</FormLabel>
                    <Select
                      value={profileData.timezone}
                      onChange={(e) =>
                        setProfileData({ ...profileData, timezone: e.target.value })
                      }
                    >
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">Eastern Time</option>
                      <option value="America/Chicago">Central Time</option>
                      <option value="America/Los_Angeles">Pacific Time</option>
                      <option value="Europe/London">London</option>
                      <option value="Asia/Tokyo">Tokyo</option>
                    </Select>
                  </FormControl>

                  <Button colorScheme="teal" onClick={handleProfileSave}>
                    Save Changes
                  </Button>
                </Stack>
              </CardBody>
            </Card>
          </TabPanel>

          <TabPanel px={0}>
            <Card mb={6}>
              <CardBody>
                <Heading size="sm" mb={4}>
                  Change Password
                </Heading>
                <Stack spacing={4}>
                  <FormControl>
                    <FormLabel>Current Password</FormLabel>
                    <Input
                      type="password"
                      value={passwordData.current}
                      onChange={(e) =>
                        setPasswordData({ ...passwordData, current: e.target.value })
                      }
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel>New Password</FormLabel>
                    <Input
                      type="password"
                      value={passwordData.new}
                      onChange={(e) =>
                        setPasswordData({ ...passwordData, new: e.target.value })
                      }
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Confirm New Password</FormLabel>
                    <Input
                      type="password"
                      value={passwordData.confirm}
                      onChange={(e) =>
                        setPasswordData({ ...passwordData, confirm: e.target.value })
                      }
                    />
                  </FormControl>

                  <Button colorScheme="teal" onClick={handlePasswordChange}>
                    Update Password
                  </Button>
                </Stack>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <Heading size="sm" mb={4}>
                  Two-Factor Authentication
                </Heading>
                <Stack spacing={4}>
                  <FormControl display="flex" alignItems="center">
                    <FormLabel mb="0">Enable 2FA</FormLabel>
                    <Switch isDisabled />
                  </FormControl>
                  <Text fontSize="sm" color="gray.500">
                    Coming soon
                  </Text>
                </Stack>
              </CardBody>
            </Card>
          </TabPanel>

          <TabPanel px={0}>
            <Card>
              <CardBody>
                <Stack spacing={6}>
                  <Box>
                    <Heading size="sm" mb={4}>
                      Theme
                    </Heading>
                    <Select
                      value={colorMode}
                      onChange={(e) => setColorMode(e.target.value as 'light' | 'dark')}
                    >
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                    </Select>
                  </Box>

                  <Divider />

                  <Box>
                    <Heading size="sm" mb={4}>
                      Accent Color
                    </Heading>
                    <Text fontSize="sm" color="gray.500">
                      Using Teal (default)
                    </Text>
                  </Box>
                </Stack>
              </CardBody>
            </Card>
          </TabPanel>

          <TabPanel px={0}>
            <Card>
              <CardBody>
                <Stack spacing={4}>
                  <FormControl display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <FormLabel mb="0">Email Notifications</FormLabel>
                      <Text fontSize="sm" color="gray.500">
                        Receive email updates
                      </Text>
                    </Box>
                    <Switch
                      isChecked={notifications.email}
                      onChange={(e) =>
                        setNotifications({ ...notifications, email: e.target.checked })
                      }
                    />
                  </FormControl>

                  <FormControl display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <FormLabel mb="0">Bot Alerts</FormLabel>
                      <Text fontSize="sm" color="gray.500">
                        Alerts when bots start/stop
                      </Text>
                    </Box>
                    <Switch
                      isChecked={notifications.botAlerts}
                      onChange={(e) =>
                        setNotifications({ ...notifications, botAlerts: e.target.checked })
                      }
                    />
                  </FormControl>

                  <FormControl display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <FormLabel mb="0">Trade Execution</FormLabel>
                      <Text fontSize="sm" color="gray.500">
                        Notifications for trade executions
                      </Text>
                    </Box>
                    <Switch
                      isChecked={notifications.tradeExecution}
                      onChange={(e) =>
                        setNotifications({ ...notifications, tradeExecution: e.target.checked })
                      }
                    />
                  </FormControl>

                  <FormControl display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <FormLabel mb="0">Price Alerts</FormLabel>
                      <Text fontSize="sm" color="gray.500">
                        Price movement notifications
                      </Text>
                    </Box>
                    <Switch
                      isChecked={notifications.priceAlerts}
                      onChange={(e) =>
                        setNotifications({ ...notifications, priceAlerts: e.target.checked })
                      }
                    />
                  </FormControl>

                  <FormControl display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <FormLabel mb="0">System Updates</FormLabel>
                      <Text fontSize="sm" color="gray.500">
                        Platform updates and maintenance
                      </Text>
                    </Box>
                    <Switch
                      isChecked={notifications.systemUpdates}
                      onChange={(e) =>
                        setNotifications({ ...notifications, systemUpdates: e.target.checked })
                      }
                    />
                  </FormControl>

                  <FormControl display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <FormLabel mb="0">Marketing</FormLabel>
                      <Text fontSize="sm" color="gray.500">
                        Product updates and offers
                      </Text>
                    </Box>
                    <Switch
                      isChecked={notifications.marketing}
                      onChange={(e) =>
                        setNotifications({ ...notifications, marketing: e.target.checked })
                      }
                    />
                  </FormControl>

                  <Button colorScheme="teal" onClick={handleNotificationsSave}>
                    Save Preferences
                  </Button>
                </Stack>
              </CardBody>
            </Card>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Box>
  );
}
