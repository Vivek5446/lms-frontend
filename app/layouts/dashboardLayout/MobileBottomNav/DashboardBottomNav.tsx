"use client";

import CommonDrawer from "@/app/component/common/Drawer/CommonDrawer";
import { hasPermission } from "@/app/config/utils/permissions";
import { expandRoleAliases } from "@/app/config/utils/roleAccess";
import stores from "@/app/store/stores";
import {
  Box,
  Collapse,
  Flex,
  HStack,
  Icon,
  Stack,
  Text,
  useColorMode,
  useColorModeValue,
} from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FiChevronDown, FiChevronRight, FiGrid } from "react-icons/fi";
import {
  getSidebarDataByRole,
  sidebarFooterData,
} from "../SidebarLayout/utils/SidebarItems";

// Subtle icon palette for the "More Options" list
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
    auth: { user, userType },
    layout: { openMobileSideDrawer, setOpenMobileSideDrawer },
  } = stores;
  const { colorMode } = useColorMode();
  const pathname = usePathname();
  const router = useRouter();
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});

  const isOpen = openMobileSideDrawer;
  const onOpen = () => setOpenMobileSideDrawer(true);
  const onClose = () => setOpenMobileSideDrawer(false);

  const isLight = colorMode === "light";
  const activeColor = useColorModeValue("purple.600", "purple.300");
  const inactiveColor = useColorModeValue("gray.500", "gray.400");
  const itemSurface = useColorModeValue("gray.50", "whiteAlpha.50");
  const itemHoverBg = useColorModeValue("purple.50", "whiteAlpha.100");
  const itemActiveBg = useColorModeValue(
    "purple.50",
    "rgba(124, 58, 237, 0.16)"
  );
  const pillActiveBg = useColorModeValue(
    "purple.50",
    "rgba(124, 58, 237, 0.22)"
  );
  const borderColor = useColorModeValue("gray.200", "gray.800");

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

  // 3 primary items (excluding Departments so Departments appears in More Options) + "More" = 4 tabs total
  const primaryItems = useMemo(
    () => allItems.filter((item: any) => !isDepartmentItem(item)).slice(0, 3),
    [allItems]
  );
  const primaryIds = useMemo(
    () => new Set(primaryItems.map((item: any) => item.id)),
    [primaryItems]
  );
  const moreItems = useMemo(
    () => allItems.filter((item: any) => !primaryIds.has(item.id)),
    [allItems, primaryIds]
  );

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
              borderRadius="xl"
              bg={active ? itemActiveBg : itemSurface}
              color={active ? activeColor : undefined}
              _hover={{ bg: itemHoverBg }}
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
                  w="36px"
                  h="36px"
                  borderRadius="lg"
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
            _hover={{ bg: itemHoverBg }}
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
              <Text
                fontSize="xs"
                fontWeight={active ? "700" : "600"}
                noOfLines={1}
              >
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

  return (
    <>
      <Box
        display={{ base: "block", lg: "none" }}
        position="fixed"
        left="0"
        right="0"
        bottom="0"
        zIndex="950"
        bg={isLight ? "rgba(255, 255, 255, 0.92)" : "rgba(17, 24, 39, 0.92)"}
        borderTop="1px solid"
        borderColor={borderColor}
        backdropFilter="blur(20px) saturate(180%)"
        borderTopRadius="2xl"
        boxShadow={
          isLight
            ? "0 -8px 28px rgba(15, 23, 42, 0.08)"
            : "0 -8px 28px rgba(0, 0, 0, 0.5)"
        }
        style={{
          paddingBottom:
            "var(--safe-area-bottom, env(safe-area-inset-bottom, 0px))",
        }}
      >
        <Flex align="center" justify="space-around" h="64px" px={2}>
          {primaryItems.map((item: any) => {
            const active = hasActiveChild(pathname, item);
            return (
              <Flex
                key={item.id}
                as="button"
                type="button"
                onClick={() => navigateTo(item.url)}
                direction="column"
                align="center"
                justify="center"
                flex={1}
                minW={0}
                h="100%"
                gap={0.5}
                color={active ? activeColor : inactiveColor}
                _active={{ transform: "scale(0.94)" }}
                transition="all 0.15s ease"
              >
                <Flex
                  align="center"
                  justify="center"
                  w="46px"
                  h="28px"
                  borderRadius="full"
                  fontSize="19px"
                  bg={active ? pillActiveBg : "transparent"}
                  transition="all 0.2s ease"
                >
                  {item.icon}
                </Flex>
                <Text
                  fontSize="10px"
                  fontWeight={active ? "700" : "500"}
                  noOfLines={1}
                  maxW="72px"
                  letterSpacing="0.01em"
                >
                  {item.name}
                </Text>
              </Flex>
            );
          })}

          <Flex
            as="button"
            type="button"
            onClick={onOpen}
            direction="column"
            align="center"
            justify="center"
            flex={1}
            minW={0}
            h="100%"
            gap={0.5}
            color={isMoreActive ? activeColor : inactiveColor}
            _active={{ transform: "scale(0.94)" }}
            transition="all 0.15s ease"
          >
            <Flex
              align="center"
              justify="center"
              w="46px"
              h="28px"
              borderRadius="full"
              bg={isMoreActive ? pillActiveBg : "transparent"}
              transition="all 0.2s ease"
            >
              <Icon as={FiGrid} boxSize="19px" />
            </Flex>
            <Text
              fontSize="10px"
              fontWeight={isMoreActive ? "700" : "500"}
              noOfLines={1}
              letterSpacing="0.01em"
            >
              More
            </Text>
          </Flex>
        </Flex>
      </Box>

      <CommonDrawer
        isOpen={isOpen}
        onClose={onClose}
        title="More Options"
        subtitle="All dashboard sections"
        isFullHeight
        bodyProps={{ p: 4 }}
      >
        <Stack spacing={2}>{renderDrawerItems(moreItems)}</Stack>
      </CommonDrawer>
    </>
  );
});

export default DashboardBottomNav;
