"use client";

import { hasPermission } from "@/app/config/utils/permissions";
import { expandRoleAliases } from "@/app/config/utils/roleAccess";
import { authentication, main } from "@/app/config/utils/routes";
import stores from "@/app/store/stores";
import {
  Box,
  Collapse,
  Divider,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  HStack,
  Icon,
  Stack,
  Text,
  VStack,
  useColorMode,
  useColorModeValue,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  FiChevronDown,
  FiChevronRight,
  FiExternalLink,
  FiHome,
  FiLogOut,
  FiMenu,
  FiMoon,
  FiSettings,
  FiSun,
} from "react-icons/fi";
import {
  getSidebarDataByRole,
  sidebarFooterData,
} from "../SidebarLayout/utils/SidebarItems";

const MotionBox = motion(Box);
const MotionFlex = motion(Flex);

const ICON_PALETTE = [
  "purple",
  "blue",
  "teal",
  "orange",
  "pink",
  "green",
  "cyan",
  "red",
] as const;

function isDepartmentItem(item: any): boolean {
  return (
    /department/i.test(String(item?.name ?? "")) ||
    /department/i.test(String(item?.url ?? ""))
  );
}

function isItemActive(pathname: string | null, url: string): boolean {
  if (!pathname || !url) return false;
  if (url === "/dashboard") {
    return pathname === "/dashboard";
  }
  return pathname === url || pathname.startsWith(`${url}/`);
}

function hasActiveChild(pathname: string | null, item: any): boolean {
  if (isItemActive(pathname, item.url)) return true;
  if (Array.isArray(item.children)) {
    return item.children.some((child: any) => hasActiveChild(pathname, child));
  }
  return false;
}

const DashboardBottomNav = observer(() => {
  const {
    auth: { user, userType, doLogout },
    layout: { openMobileSideDrawer, setOpenMobileSideDrawer },
  } = stores;
  const { colorMode, toggleColorMode } = useColorMode();
  const pathname = usePathname();
  const router = useRouter();
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const isOpen = openMobileSideDrawer;
  const onOpen = () => setOpenMobileSideDrawer(true);
  const onClose = () => setOpenMobileSideDrawer(false);

  const isDark = colorMode === "dark";
  const isLight = !isDark;

  // Business Sahayata DashboardMobileBottomNav visual tokens adapted to LMS brand
  const dockBg = useColorModeValue(
    "rgba(255, 255, 255, 0.96)",
    "rgba(11, 17, 32, 0.95)"
  );
  const dockBorder = useColorModeValue(
    "rgba(226, 232, 240, 0.95)",
    "rgba(255, 255, 255, 0.1)"
  );
  const activeColor = useColorModeValue("brand.600", "brand.300");
  const inactiveColor = useColorModeValue("#64748B", "#94A3B8");
  const centerRingBg = useColorModeValue("#FFFFFF", "#0B1120");
  const drawerBg = useColorModeValue("#FFFFFF", "#0B1120");
  const drawerBorder = useColorModeValue("#E2E8F0", "rgba(255, 255, 255, 0.1)");
  const drawerItemHoverBg = useColorModeValue("gray.50", "rgba(255, 255, 255, 0.05)");
  const itemSurface = useColorModeValue("gray.50", "whiteAlpha.50");
  const itemActiveBg = useColorModeValue("purple.50", "rgba(124, 58, 237, 0.16)");

  const roleList = useMemo(() => {
    const rawRole = String(userType || user?.role || "admin").toLowerCase();
    return [rawRole];
  }, [userType, user?.role]);

  const allItems = useMemo(() => {
    const mainItems = getSidebarDataByRole(roleList, user);
    const effectiveRoles = expandRoleAliases(roleList);
    const footerItems = sidebarFooterData.filter(
      (item) =>
        (!item.role || item.role.some((r) => effectiveRoles.includes(r))) &&
        (!item.permissionKey || hasPermission(user, item.permissionKey))
    );

    return [...mainItems, ...footerItems];
  }, [roleList, user]);

  // Build up to 5 tabs: [side1, side2, center(Dashboard/Home), side3, More]
  const { dockItems, moreItems } = useMemo(() => {
    const eligible = allItems.filter((item: any) => !isDepartmentItem(item));
    const centerCandidate =
      eligible.find((item: any) => item.url === "/dashboard") || eligible[0];
    const sideCandidates = eligible
      .filter((item: any) => item.id !== centerCandidate?.id)
      .slice(0, 3);

    const usedIds = new Set<number>();
    if (centerCandidate) usedIds.add(centerCandidate.id);
    sideCandidates.forEach((item: any) => usedIds.add(item.id));

    const leftTabs = sideCandidates.slice(0, 2).map((item: any) => ({
      ...item,
      isCenter: false,
      isMore: false,
    }));
    const rightTabs = sideCandidates.slice(2, 3).map((item: any) => ({
      ...item,
      isCenter: false,
      isMore: false,
    }));

    const centerTab = centerCandidate
      ? [{ ...centerCandidate, isCenter: true, isMore: false }]
      : [
          {
            id: -1,
            name: "Home",
            url: main.home,
            icon: <Icon as={FiHome} />,
            isCenter: true,
            isMore: false,
          },
        ];

    const moreTab = {
      id: -999,
      name: "More",
      url: "",
      icon: <Icon as={FiMenu} />,
      isCenter: false,
      isMore: true,
    };

    return {
      dockItems: [...leftTabs, ...centerTab, ...rightTabs, moreTab],
      moreItems: allItems.filter((item: any) => !usedIds.has(item.id)),
    };
  }, [allItems]);

  const isMoreActive = useMemo(
    () => isOpen || moreItems.some((item) => hasActiveChild(pathname, item)),
    [isOpen, moreItems, pathname]
  );

  const navigateTo = (url: string) => {
    onClose();
    if (url) {
      router.push(url);
    }
  };

  const handleLogout = async () => {
    onClose();
    if (doLogout) {
      await doLogout();
    } else if (stores.auth?.logout) {
      await stores.auth.logout();
    }
    router.push(authentication.login);
  };

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getIconTone = (index: number) => {
    const c = ICON_PALETTE[index % ICON_PALETTE.length];
    return {
      bg: isLight ? `${c}.50` : `${c}.900`,
      color: isLight ? `${c}.500` : `${c}.300`,
    };
  };

  const renderDrawerItems = (items: any[], depth = 0, parentToneIndex = 0) =>
    items.map((item: any, index: number) => {
      const hasChildren = Boolean(item.children && item.children.length > 0);
      const active =
        depth === 0
          ? hasActiveChild(pathname, item)
          : isItemActive(pathname, item.url) || hasActiveChild(pathname, item);
      const isExpanded = Boolean(expandedIds[item.id] ?? active);
      const tone = getIconTone(depth === 0 ? index : parentToneIndex);

      if (depth === 0) {
        return (
          <Box key={item.id}>
            <Flex
              as="button"
              type="button"
              w="100%"
              align="center"
              justify="space-between"
              px={3.5}
              py={3}
              borderRadius="16px"
              bg={active ? itemActiveBg : itemSurface}
              color={active ? activeColor : undefined}
              _hover={{ bg: drawerItemHoverBg }}
              _active={{ transform: "scale(0.99)" }}
              transition="all 0.15s ease"
              onClick={() => {
                if (hasChildren) {
                  toggleExpand(item.id);
                } else {
                  navigateTo(item.url);
                }
              }}
            >
              <HStack spacing={3} minW={0}>
                <Flex
                  w="38px"
                  h="38px"
                  borderRadius="12px"
                  align="center"
                  justify="center"
                  bg={tone.bg}
                  color={tone.color}
                  fontSize="17px"
                  flexShrink={0}
                >
                  {item.icon}
                </Flex>
                <Text fontSize="sm" fontWeight="700" noOfLines={1}>
                  {item.name}
                </Text>
              </HStack>
              <Icon
                as={
                  hasChildren
                    ? isExpanded
                      ? FiChevronDown
                      : FiChevronRight
                    : FiChevronRight
                }
                boxSize={4}
                color={inactiveColor}
              />
            </Flex>

            {hasChildren ? (
              <Collapse in={isExpanded} animateOpacity>
                <Stack spacing={1} pl={5} pt={1.5} pb={1}>
                  {renderDrawerItems(item.children, depth + 1, index)}
                </Stack>
              </Collapse>
            ) : null}
          </Box>
        );
      }

      return (
        <Box key={item.id}>
          <Flex
            as="button"
            type="button"
            w="100%"
            align="center"
            justify="space-between"
            px={3}
            py={2.5}
            borderRadius="lg"
            bg={active ? itemActiveBg : "transparent"}
            color={active ? activeColor : inactiveColor}
            _hover={{ bg: drawerItemHoverBg }}
            onClick={() => {
              if (hasChildren) {
                toggleExpand(item.id);
              } else {
                navigateTo(item.url);
              }
            }}
          >
            <HStack spacing={2.5} minW={0}>
              <Box fontSize="13px" color={tone.color}>
                {item.icon}
              </Box>
              <Text fontSize="xs" fontWeight={active ? "700" : "600"} noOfLines={1}>
                {item.name}
              </Text>
            </HStack>
            <Icon
              as={
                hasChildren
                  ? isExpanded
                    ? FiChevronDown
                    : FiChevronRight
                  : FiChevronRight
              }
              boxSize={3.5}
            />
          </Flex>

          {hasChildren ? (
            <Collapse in={isExpanded} animateOpacity>
              <Stack spacing={1} pl={4} pt={1} pb={0.5}>
                {renderDrawerItems(item.children, depth + 1, parentToneIndex)}
              </Stack>
            </Collapse>
          ) : null}
        </Box>
      );
    });

  if (!isMounted) return null;

  return (
    <>
      <Box
        as="nav"
        aria-label="Dashboard Mobile Navigation"
        position="fixed"
        bottom={0}
        left={0}
        right={0}
        zIndex={1000}
        display={{ base: "block", lg: "none" }}
        bg={dockBg}
        backdropFilter="blur(20px)"
        borderTop="1px solid"
        borderColor={dockBorder}
        boxShadow="0 -4px 24px rgba(0, 0, 0, 0.08)"
        pt={1}
        pb="max(var(--safe-area-bottom, env(safe-area-inset-bottom, 0px)), 8px)"
        transition="background-color 0.25s ease, border-color 0.25s ease"
      >
        <Flex
          w="full"
          maxW="560px"
          mx="auto"
          h="56px"
          justify="space-around"
          align="center"
          px={2}
          position="relative"
        >
          {dockItems.map((item: any) => {
            const isActive = item.isMore
              ? isMoreActive
              : hasActiveChild(pathname, item);

            // ─── CENTER ELEVATED BUTTON ───────────────────────────────────
            if (item.isCenter) {
              return (
                <Flex
                  key={item.id}
                  flex="1"
                  direction="column"
                  align="center"
                  justify="center"
                  position="relative"
                  h="full"
                  cursor="pointer"
                  onClick={() => navigateTo(item.url)}
                  role="button"
                  aria-label={item.name}
                  _focus={{ outline: "none" }}
                >
                  <MotionFlex
                    mt="-24px"
                    w="52px"
                    h="52px"
                    borderRadius="full"
                    bg={centerRingBg}
                    p="3px"
                    boxShadow={
                      isActive
                        ? "0 10px 24px rgba(124, 58, 237, 0.42)"
                        : "0 6px 18px rgba(0, 0, 0, 0.18)"
                    }
                    align="center"
                    justify="center"
                    whileTap={{ scale: 0.92 }}
                    animate={{ y: isActive ? -3 : 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  >
                    <Flex
                      w="full"
                      h="full"
                      borderRadius="full"
                      bgGradient="linear(135deg, brand.600 0%, brand.400 100%)"
                      color="white"
                      align="center"
                      justify="center"
                      fontSize="20px"
                      boxShadow="inset 0 1px 2px rgba(255, 255, 255, 0.25)"
                    >
                      {item.icon}
                    </Flex>
                  </MotionFlex>

                  <Text
                    fontSize="10px"
                    fontWeight={isActive ? "800" : "600"}
                    color={isActive ? activeColor : inactiveColor}
                    mt={1}
                    lineHeight="1"
                    letterSpacing="-0.01em"
                    noOfLines={1}
                  >
                    {item.name}
                  </Text>
                </Flex>
              );
            }

            // ─── STANDARD SIDE TABS ───────────────────────────────────────
            return (
              <MotionFlex
                key={item.id}
                flex="1"
                h="50px"
                direction="column"
                align="center"
                justify="center"
                position="relative"
                cursor="pointer"
                borderRadius="xl"
                onClick={() => (item.isMore ? onOpen() : navigateTo(item.url))}
                whileTap={{ scale: 0.92 }}
                role="button"
                aria-label={item.name}
              >
                <MotionBox
                  position="relative"
                  zIndex={1}
                  mt="4px"
                  fontSize="19px"
                  color={isActive ? activeColor : inactiveColor}
                  animate={{
                    y: isActive ? -1 : 0,
                    scale: isActive ? 1.08 : 1,
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                >
                  {item.icon}
                </MotionBox>

                <Text
                  position="relative"
                  zIndex={1}
                  fontSize="10px"
                  fontWeight={isActive ? "700" : "500"}
                  color={isActive ? activeColor : inactiveColor}
                  mt={1}
                  lineHeight="1"
                  letterSpacing="-0.01em"
                  noOfLines={1}
                  maxW="70px"
                  transition="color 0.2s ease"
                >
                  {item.name}
                </Text>
              </MotionFlex>
            );
          })}
        </Flex>
      </Box>

      {/* ─── MORE & ACCOUNT DRAWER ──────────────────────────────────────── */}
      <Drawer isOpen={isOpen} placement="bottom" size="full" onClose={onClose}>
        <DrawerOverlay backdropFilter="blur(6px)" />
        <DrawerContent
          bg={drawerBg}
          borderTopRadius="none"
          w="100%"
          maxW="100%"
          h="100dvh"
          maxH="100dvh"
          pt="var(--safe-area-top, env(safe-area-inset-top, 0px))"
          pb="max(var(--safe-area-bottom, env(safe-area-inset-bottom, 0px)), 16px)"
        >
          <DrawerCloseButton
            top="calc(var(--safe-area-top, env(safe-area-inset-top, 0px)) + 16px)"
            right={4}
            borderRadius="full"
          />

          <DrawerHeader pt={4} pb={3} borderBottom="1px solid" borderColor={drawerBorder}>
            <Text fontSize="lg" fontWeight="800">
              Menu & Settings
            </Text>
            <Text fontSize="xs" fontWeight="500" color={inactiveColor}>
              Navigation, account & preferences
            </Text>
          </DrawerHeader>

          <DrawerBody px={4} py={4} overflowY="auto">
            <VStack spacing={2} align="stretch">
              {moreItems.length > 0 && (
                <>
                  {renderDrawerItems(moreItems)}
                  <Divider borderColor={drawerBorder} my={2} />
                </>
              )}

              {/* Go to Home Page (/) */}
              <Flex
                as="button"
                type="button"
                onClick={() => navigateTo(main.home)}
                align="center"
                gap={3}
                p={3}
                borderRadius="16px"
                _hover={{ bg: drawerItemHoverBg }}
                transition="all 0.15s ease"
                textAlign="left"
              >
                <Flex
                  w="40px"
                  h="40px"
                  borderRadius="12px"
                  bg="rgba(16, 185, 129, 0.12)"
                  color="teal.400"
                  align="center"
                  justify="center"
                >
                  <Icon as={FiExternalLink} boxSize={5} />
                </Flex>
                <Box flex="1">
                  <Text fontSize="sm" fontWeight="700">
                    Go to Home Page
                  </Text>
                  <Text fontSize="xs" color={inactiveColor}>
                    Return to the main LMS website
                  </Text>
                </Box>
              </Flex>

              {/* Profile & Account Settings */}
              <Flex
                as="button"
                type="button"
                onClick={() => navigateTo("/dashboard/user-profile")}
                align="center"
                gap={3}
                p={3}
                borderRadius="16px"
                _hover={{ bg: drawerItemHoverBg }}
                transition="all 0.15s ease"
                textAlign="left"
              >
                <Flex
                  w="40px"
                  h="40px"
                  borderRadius="12px"
                  bg="rgba(99, 102, 241, 0.12)"
                  color="blue.400"
                  align="center"
                  justify="center"
                >
                  <Icon as={FiSettings} boxSize={5} />
                </Flex>
                <Box flex="1">
                  <Text fontSize="sm" fontWeight="700">
                    Profile & Settings
                  </Text>
                  <Text fontSize="xs" color={inactiveColor}>
                    Manage your account details
                  </Text>
                </Box>
              </Flex>

              {/* Theme Mode Switcher */}
              <Flex
                as="button"
                type="button"
                onClick={toggleColorMode}
                align="center"
                gap={3}
                p={3}
                borderRadius="16px"
                _hover={{ bg: drawerItemHoverBg }}
                transition="all 0.15s ease"
                textAlign="left"
              >
                <Flex
                  w="40px"
                  h="40px"
                  borderRadius="12px"
                  bg="rgba(139, 92, 246, 0.12)"
                  color="purple.400"
                  align="center"
                  justify="center"
                >
                  <Icon as={isDark ? FiSun : FiMoon} boxSize={5} />
                </Flex>
                <Box flex="1">
                  <Text fontSize="sm" fontWeight="700">
                    {isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                  </Text>
                  <Text fontSize="xs" color={inactiveColor}>
                    Adjust interface appearance
                  </Text>
                </Box>
              </Flex>

              {/* Log Out */}
              <Flex
                as="button"
                type="button"
                onClick={handleLogout}
                align="center"
                gap={3}
                p={3}
                borderRadius="16px"
                _hover={{ bg: "rgba(239, 68, 68, 0.1)" }}
                transition="all 0.15s ease"
                textAlign="left"
                color="red.400"
              >
                <Flex
                  w="40px"
                  h="40px"
                  borderRadius="12px"
                  bg="rgba(239, 68, 68, 0.12)"
                  align="center"
                  justify="center"
                >
                  <Icon as={FiLogOut} boxSize={5} />
                </Flex>
                <Box flex="1">
                  <Text fontSize="sm" fontWeight="700">
                    Log Out
                  </Text>
                  <Text fontSize="xs" color={inactiveColor}>
                    End your active session securely
                  </Text>
                </Box>
              </Flex>
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
});

export default DashboardBottomNav;
