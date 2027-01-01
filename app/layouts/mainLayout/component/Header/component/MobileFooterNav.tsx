'use client';

import stores from '@/app/store/stores';
import {
  Box,
  Flex,
  Icon,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { observer } from 'mobx-react-lite';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import type { IconType } from 'react-icons';
import {
  FiBookOpen,
  FiGlobe,
  FiHome,
  FiMessageCircle,
  FiUser,
} from 'react-icons/fi';

interface MobileFooterNavProps {
  mobileMenuOpen?: boolean;
  onToggleMobileMenu?: () => void;
}

interface BottomNavLink {
  href: string;
  label: string;
  icon: IconType;
  isCenter?: boolean;
  isAccount?: boolean;
}

const MotionBox = motion(Box);
const MotionFlex = motion(Flex);

export const MobileFooterNav = observer(
  ({
    mobileMenuOpen,
    onToggleMobileMenu,
  }: MobileFooterNavProps) => {
    const pathname = usePathname() || '/';
    const router = useRouter();
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
      setIsMounted(true);
    }, []);

    const user = stores.auth.user;
    const isLoggedIn = isMounted && Boolean(user);

    // Theme-aware tokens matching business sahayata mobile bottom nav
    const dockBg = useColorModeValue(
      'rgba(255, 255, 255, 0.94)',
      'rgba(11, 17, 32, 0.94)'
    );
    const dockBorder = useColorModeValue(
      'rgba(226, 232, 240, 0.9)',
      'rgba(255, 255, 255, 0.1)'
    );
    const activeColor = useColorModeValue('brand.600', 'brand.300');
    const inactiveColor = useColorModeValue('gray.500', 'gray.400');
    const centerRingBg = useColorModeValue('white', 'gray.900');

    // Ordered with HOME in the exact center (index 2)
    const navItems: BottomNavLink[] = React.useMemo(
      () => [
        {
          href: '/course',
          label: 'Courses',
          icon: FiBookOpen,
        },
        {
          href: '/chat',
          label: 'Community',
          icon: FiMessageCircle,
        },
        {
          href: '/',
          label: 'Home',
          icon: FiHome,
          isCenter: true,
        },
        {
          href: '/news',
          label: 'News',
          icon: FiGlobe,
        },
        {
          href: isLoggedIn ? '/user-profile' : '/login',
          label: isLoggedIn ? 'Profile' : 'Login',
          icon: FiUser,
          isAccount: true,
        },
      ],
      [isLoggedIn]
    );

    const isTabActive = (item: BottomNavLink) => {
      if (item.href === '/') {
        return pathname === '/';
      }
      return pathname.startsWith(item.href);
    };

    const handleNavClick = (item: BottomNavLink) => {
      router.push(item.href);
    };

    return (
      <Box
        as="nav"
        aria-label="Mobile Bottom Navigation"
        position="fixed"
        bottom={0}
        left={0}
        right={0}
        zIndex={1000}
        display={{ base: 'block', md: 'none' }}
        bg={dockBg}
        backdropFilter="blur(16px)"
        borderTop="1px solid"
        borderColor={dockBorder}
        boxShadow="0 -4px 20px rgba(0, 0, 0, 0.05)"
        pb="max(var(--safe-area-bottom, env(safe-area-inset-bottom, 0px)), 8px)"
        pt={0}
        transition="background-color 0.2s ease, border-color 0.2s ease"
        data-mobile-menu-open={mobileMenuOpen}
        data-has-toggle-handler={typeof onToggleMobileMenu === 'function'}
      >
        <Flex
          w="full"
          maxW="540px"
          mx="auto"
          h="56px"
          justify="space-around"
          align="center"
          px={1.5}
          position="relative"
        >
          {navItems.map((item) => {
            const isActive = isTabActive(item);

            // ─── CENTER ELEVATED HOME BUTTON ────────────────────────────────
            if (item.isCenter) {
              return (
                <Flex
                  key={item.label}
                  flex="1"
                  direction="column"
                  align="center"
                  justify="center"
                  position="relative"
                  h="full"
                  cursor="pointer"
                  onClick={() => handleNavClick(item)}
                  role="button"
                  aria-label="Home"
                  _focus={{ outline: 'none' }}
                >
                  <MotionFlex
                    mt="-20px"
                    w="48px"
                    h="48px"
                    borderRadius="full"
                    bg={centerRingBg}
                    p="3px"
                    boxShadow="0 -3px 12px rgba(0, 0, 0, 0.16)"
                    align="center"
                    justify="center"
                    whileTap={{ scale: 0.9 }}
                    animate={{
                      y: isActive ? -2 : 0,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 400,
                      damping: 22,
                    }}
                  >
                    <Flex
                      w="full"
                      h="full"
                      borderRadius="full"
                      bgGradient={
                        isActive
                          ? 'linear(to-tr, brand.600, brand.400)'
                          : 'linear(to-tr, gray.800, gray.700)'
                      }
                      color="white"
                      align="center"
                      justify="center"
                      boxShadow={
                        isActive
                          ? '0 8px 20px -4px rgba(124, 58, 237, 0.4)'
                          : '0 6px 14px -4px rgba(0, 0, 0, 0.25)'
                      }
                      transition="all 0.25s ease"
                    >
                      <Icon as={item.icon} boxSize="20px" strokeWidth={2.3} />
                    </Flex>
                  </MotionFlex>

                  <Text
                    fontSize="10px"
                    fontWeight={isActive ? '800' : '600'}
                    color={isActive ? activeColor : inactiveColor}
                    mt={0.5}
                    lineHeight="1"
                    letterSpacing="-0.01em"
                  >
                    {item.label}
                  </Text>
                </Flex>
              );
            }

            // ─── SIDE TABS ──────────────────────────────────────────────────
            return (
              <MotionFlex
                key={item.label}
                flex="1"
                h="50px"
                direction="column"
                align="center"
                justify="center"
                position="relative"
                cursor="pointer"
                borderRadius="xl"
                onClick={() => handleNavClick(item)}
                whileTap={{ scale: 0.92 }}
                role="button"
                aria-label={item.label}
              >
                <MotionBox
                  position="relative"
                  zIndex={1}
                  animate={{ y: isActive ? -1.5 : 0, scale: isActive ? 1.08 : 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 400,
                    damping: 20,
                  }}
                >
                  <Icon
                    as={item.icon}
                    boxSize="19px"
                    color={isActive ? activeColor : inactiveColor}
                    strokeWidth={isActive ? 2.4 : 2}
                    transition="color 0.2s ease"
                  />

                  {item.isAccount && isLoggedIn && (
                    <Box
                      position="absolute"
                      top="-2px"
                      right="-3px"
                      w="7px"
                      h="7px"
                      borderRadius="full"
                      bg="green.500"
                      border="1.5px solid"
                      borderColor={centerRingBg}
                    />
                  )}
                </MotionBox>

                <Text
                  position="relative"
                  zIndex={1}
                  fontSize="10px"
                  fontWeight={isActive ? '700' : '500'}
                  color={isActive ? activeColor : inactiveColor}
                  mt={0.5}
                  lineHeight="1"
                  letterSpacing="-0.01em"
                  transition="color 0.2s ease"
                >
                  {item.label}
                </Text>
              </MotionFlex>
            );
          })}
        </Flex>
      </Box>
    );
  }
);
