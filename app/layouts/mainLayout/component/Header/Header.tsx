'use client'

import { PERMISSION_KEYS, hasAnyCourseViewPermission, hasPermission } from '@/app/config/utils/permissions';
import { isLearnerRole, isManagerRole } from '@/app/config/utils/roleAccess';
import stores from '@/app/store/stores';
import dynamic from 'next/dynamic';
import {
  Avatar,
  Box,
  Button,
  Link as ChakraLink,
  Collapse,
  Container,
  Flex,
  HStack,
  Icon,
  IconButton,
  Image,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Stack,
  Text,
  useColorMode,
  Drawer,
  DrawerOverlay,
  DrawerContent,
  DrawerBody,
  DrawerCloseButton,
} from '@chakra-ui/react';
import { observer } from 'mobx-react-lite';
import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { FiBookOpen, FiGrid, FiHome, FiUser, FiMessageCircle } from 'react-icons/fi';

const HeaderThemeSwitch = dynamic(
  () => import('../../../dashboardLayout/HeaderLayout/component/HeaderNavbar/HeaderThemeSwitch/HeaderThemeSwitch'),
  { ssr: false }
);
const HeaderNotification = dynamic(
  () => import('../../../dashboardLayout/HeaderLayout/component/HeaderNavbar/HeaderNotification/HeaderNotification'),
  { ssr: false }
);
const HeaderProfile = dynamic(
  () => import('../../../dashboardLayout/HeaderLayout/component/HeaderNavbar/HeaderProfile/HeaderProfile'),
  { ssr: false }
);
import UserProfileDrawer from './UserProfileDrawer';
import { MobileFooterNav } from './component/MobileFooterNav';
import { MobileMenuDrawer } from './component/MobileMoreMenu';

interface NavLink {
  href: string;
  label: string;
}

const Header: React.FC = observer(() => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { colorMode, toggleColorMode } = useColorMode();
  const user = stores.auth.user;
  const role = String(stores.auth.userType || user?.role || '').toLowerCase();
  const isLoggedIn = Boolean(user);
  const isLearner = isLoggedIn && isLearnerRole(role);
  const isManagerUser = isLoggedIn && isManagerRole(role);
  const hasDashboardAccess =
    isLoggedIn &&
    (role === 'superadmin' ||
      hasPermission(user, PERMISSION_KEYS.VIEW_DASHBOARD) ||
      hasPermission(user, PERMISSION_KEYS.VIEW_USERS) ||
      hasAnyCourseViewPermission(user) ||
      hasPermission(user, PERMISSION_KEYS.VIEW_BATCHES));
  const appHref =
    role === 'superadmin' || hasPermission(user, PERMISSION_KEYS.VIEW_DASHBOARD)
      ? '/dashboard'
      : hasPermission(user, PERMISSION_KEYS.VIEW_USERS)
        ? '/dashboard/users'
        : hasAnyCourseViewPermission(user)
          ? '/dashboard/course'
          : hasPermission(user, PERMISSION_KEYS.VIEW_BATCHES)
            ? '/dashboard/batches'
            : '/course';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setIsSidebarOpen(false);
  }, [pathname]);

  const navLinks: NavLink[] = useMemo(() => ([
    { href: '/', label: 'Home' },
    { href: '/course', label: 'Courses' },
    { href: '/quiz', label: 'Quiz' },
    ...(isLearner ? [{ href: '/batches', label: 'Batches' }] : []),
    ...(isManagerUser ? [{ href: '/manager', label: 'Learners' }] : []),
    { href: '/chat', label: 'Community' },
    { href: '/news', label: 'News' },
    { href: '/about-us', label: 'About Us' },
    { href: '/contact-us', label: 'Contact Us' },
  ]), [isLearner, isManagerUser]);

  const bottomNavLinks = useMemo(() => {
    const links = [
      { href: '/', label: 'Home', icon: FiHome },
      { href: '/course', label: 'Courses', icon: FiBookOpen },
    ];

    // 3. Center Profile/Login Button
    const profileLink = isLoggedIn
      ? { href: '/dashboard', label: 'Dashboard', icon: FiUser, isCenter: true }
      : { href: '/login', label: 'Login', icon: FiUser, isCenter: true };

    links.push(profileLink);

    // 4. Fill the 4th spot so we always have exactly 5 tabs (including 'More')
    if (isLearner) {
      links.push({ href: '/chat', label: 'Community', icon: FiMessageCircle });
    } else if (isManagerUser) {
      links.push({ href: '/chat', label: 'Community', icon: FiMessageCircle });
    } else {
      links.push({ href: '/chat', label: 'Community', icon: FiMessageCircle });
    }

    return links;
  }, [appHref, isLearner, isLoggedIn, isManagerUser]);

  const handleLogout = () => {
    stores.auth.logout();
    setMobileMenuOpen(false);
    setIsProfileOpen(false);
    router.push('/login');
  };

  const displayName = user?.name || user?.username || 'Account';

  return (
    <>
      <Box
        as="header"
        position="sticky"
        w="100%"
        top="0"
        zIndex="1000"
        bg={colorMode === 'light' ? (scrolled ? 'rgba(255, 255, 255, 0.95)' : 'white') : (scrolled ? 'rgba(11, 17, 32, 0.95)' : 'rgba(10, 15, 30, 0.95)')}
        backdropFilter={scrolled ? 'blur(12px) saturate(180%)' : 'none'}
        borderBottom="1px solid"
        borderColor={colorMode === 'light' ? 'gray.100' : 'rgba(255, 255, 255, 0.08)'}
        boxShadow={scrolled ? (colorMode === 'light' ? 'sm' : '0 4px 20px -4px rgba(0, 0, 0, 0.5)') : 'none'}
        transition="all 0.2s ease"
        py={{ base: 2, md: 2.5 }}
        style={{
          paddingTop: 'calc(var(--safe-area-top, env(safe-area-inset-top, 0px)) + 8px)'
        }}
      >
        {/* Premium subtle top gradient line */}
        <Box
          position="absolute"
          top="0"
          left="0"
          right="0"
          h="1px"
          bgGradient={colorMode === 'light' ? 'linear(to-r, transparent, brand.400, brand.600, transparent)' : 'linear(to-r, transparent, brand.300, brand.500, transparent)'}
          opacity={0.6}
        />
        <Container maxW="full" px={{ base: 3, md: 6 }}>
          <Flex align="center" justify="space-between" gap={4} position="relative" w="100%">
            {/* Left Section (Logo) */}
            <Box flex={{ base: "none", md: 1 }} display="flex" alignItems="center">
              <ChakraLink as={NextLink} href="/" _hover={{ textDecoration: 'none' }} display="flex" alignItems="center" gap={{ base: 1, md: 3 }}>
                <Box transition="transform 0.4s ease" _hover={{ transform: 'scale(1.06) rotate(-2deg)' }}>
                  <Image
                    src="https://www.lmscert.com/Logo%20LMS%20-1-.svg"
                    alt="LMS Logo"
                    h={{ base: '28px', md: '36px' }}
                    objectFit="contain"
                  />
                </Box>
                <Text
                  fontWeight="800"
                  fontSize={{ base: 'md', lg: 'xl' }}
                  letterSpacing="-1px"
                    bgGradient={colorMode === 'light' ? 'linear(to-tr, brand.600, brand.400)' : 'linear(to-tr, brand.400, brand.200)'}
                  bgClip="text"
                  display={{ base: 'none', lg: 'block' }}
                >
                  LMS
                </Text>
              </ChakraLink>
            </Box>

            {/* Center Section (Navigation) */}
            <Flex flex={{ base: "none", md: "auto" }} justify="center">
              <HStack
                gap={6}
                display={{ base: 'none', md: 'flex' }}
                bg="transparent"
                p={0}
              >
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <ChakraLink
                    key={link.href}
                    as={NextLink}
                    href={link.href}
                    px={2}
                    py={1.5}
                    fontSize="15px"
                    fontWeight={isActive ? "700" : "500"}
                    color={isActive ? (colorMode === 'light' ? 'gray.900' : 'white') : (colorMode === 'light' ? 'gray.500' : 'gray.400')}
                    bg="transparent"
                    transition="all 0.2s ease"
                    position="relative"
                    _hover={{
                      color: colorMode === 'light' ? 'brand.600' : 'blue.300',
                      textDecoration: 'none',
                      _after: {
                        transform: 'scaleX(1)',
                        opacity: 1,
                      }
                    }}
                    _after={{
                      content: '""',
                      position: 'absolute',
                      bottom: '-4px',
                      left: 0,
                      width: '100%',
                      height: '2px',
                      bgGradient: colorMode === 'light' ? 'linear(to-r, brand.400, brand.600)' : 'linear(to-r, blue.400, blue.500)',
                      borderRadius: 'full',
                      transform: isActive ? 'scaleX(1)' : 'scaleX(0)',
                      opacity: isActive ? 1 : 0,
                      transformOrigin: 'center',
                      transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease',
                    }}
                  >
                    {link.label}
                  </ChakraLink>
                );
              })}
              </HStack>
            </Flex>

            {/* Right Section (Icons & Profile) */}
            <Flex flex={{ base: 1, md: 1 }} justify="flex-end">
              <HStack gap={{ base: 2, md: 2.5 }}>
              <Box display={{ base: 'none', md: 'block' }}>
                <HeaderThemeSwitch />
              </Box>

              {isLoggedIn ? (
                <>
                  {/* Mobile Dashboard Shortcut (permission-gated) */}
                  {hasDashboardAccess ? (
                    <Button
                      as={NextLink}
                      href={appHref}
                      display={{ base: 'inline-flex', md: 'none' }}
                      size="xs"
                      colorScheme="brand"
                      borderRadius="full"
                      leftIcon={<Icon as={FiGrid} boxSize={3} />}
                      px={2.5}
                      h="30px"
                      fontWeight="600"
                      flexShrink={0}
                    >
                      Dashboard
                    </Button>
                  ) : null}

                  <HeaderNotification />
                  <HeaderProfile />
                </>
              ) : (
                <ChakraLink
                  as={NextLink}
                  href="/login"
                  display={{ base: 'flex', sm: 'flex' }}
                  bgGradient={colorMode === 'light' ? 'linear(to-r, brand.600, brand.500)' : 'linear(to-r, brand.500, brand.400)'}
                  color="white"
                  px={{ base: 4, sm: 6 }}
                  py={1.5}
                  borderRadius="full"
                  fontWeight="bold"
                  fontSize="xs"
                  boxShadow={colorMode === 'light' ? '0 4px 14px 0 rgba(79, 70, 229, 0.3)' : '0 4px 14px 0 rgba(99, 102, 241, 0.3)'}
                  _hover={{
                    bgGradient: colorMode === 'light' ? 'linear(to-r, brand.700, brand.600)' : 'linear(to-r, brand.600, brand.500)',
                    transform: 'translateY(-1px)',
                    boxShadow: colorMode === 'light' ? '0 6px 20px rgba(79, 70, 229, 0.4)' : '0 6px 20px rgba(99, 102, 241, 0.4)',
                    textDecoration: 'none',
                  }}
                  transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
                >
                  Login
                </ChakraLink>
              )}
            </HStack>
            </Flex>
          </Flex>
        </Container>
      </Box>

      {/* Top Hamburger Sidebar */}
      <MobileMenuDrawer
          isOpen={isSidebarOpen}
          placement="right"
          onClose={() => setIsSidebarOpen(false)}
          onProfileClick={() => setIsProfileOpen(true)}
        />

      {/* Bottom More Menu */}
      <MobileMenuDrawer
        isOpen={mobileMenuOpen}
        placement="bottom"
        onClose={() => setMobileMenuOpen(false)}
        onProfileClick={() => setIsProfileOpen(true)}
      />

      {/* Bottom Footer Navigation */}
      {!pathname.startsWith('/chat') && (
        <MobileFooterNav
          mobileMenuOpen={mobileMenuOpen}
          onToggleMobileMenu={() => setMobileMenuOpen((open) => !open)}
        />
      )}

      <UserProfileDrawer isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </>
  );
});

export default Header;
