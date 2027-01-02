"use client";
import { BellIcon } from "@chakra-ui/icons";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerOverlay,
  Flex,
  HStack,
  IconButton,
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
  Portal,
  Skeleton,
  SkeletonCircle,
  Text,
  useBreakpointValue,
  useColorModeValue,
} from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatDate } from "../../../../../../component/config/utils/dateUtils";
import { paginationLimit } from "../../../../../../component/config/utils/variable";
import stores from "../../../../../../store/stores";
import { dashboardPalette } from "../../../../dashboardPalette";

interface Notification {
  _id: any;
  userName: string;
  userAvatar: string;
  message: string;
  target: string;
  createdAt: Date;
  designation: string;
  isRead: boolean;
  type: string;
}

const FILTERS = ["All", "Unread", "Read"] as const;
type Filter = (typeof FILTERS)[number];

const FILTER_VALUE = { All: "All", Unread: false, Read: true };

const BellGlyph = ({ size = 24 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M6 9a6 6 0 0 1 12 0c0 5 1.5 6.5 2.2 7.2a.5.5 0 0 1-.35.85H4.15a.5.5 0 0 1-.35-.85C4.500 15.5 6 14 6 9Z" />
    <path d="M10 20.200a2.200 2.200 0 0 0 4 0" />
  </svg>
);

const NotificationComponent = observer(() => {
  const {
    dashboardStore: { getNotifications, notification, markAsReadNotifications },
  } = stores;

  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("All");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [markingId, setMarkingId] = useState<any>(null);
  const requestRef = useRef(0);
  const isMobile = useBreakpointValue({ base: true, md: false }) ?? false;

  const cShell = useColorModeValue("white", dashboardPalette.shell);
  const cSurface = useColorModeValue("white", dashboardPalette.surface);
  const cSurfaceAlt = useColorModeValue("gray.50", dashboardPalette.surfaceAlt);
  const cSurfaceSoft = useColorModeValue("gray.100", dashboardPalette.surfaceSoft);
  const cBorder = useColorModeValue("gray.200", dashboardPalette.border);
  const cText = useColorModeValue("gray.800", dashboardPalette.text);
  const cTextMuted = useColorModeValue("gray.500", dashboardPalette.textMuted);
  const cAccent = useColorModeValue("blue.600", dashboardPalette.accent);
  const cAccentGlow = useColorModeValue("rgba(37, 99, 235, 0.06)", dashboardPalette.accentGlow);
  const cDanger = useColorModeValue("red.500", dashboardPalette.danger);
  const cShadow = useColorModeValue(
    "0 16px 40px rgba(0, 0, 0, 0.12)",
    "0 24px 60px rgba(0, 0, 0, 0.5)"
  );
  const skStart = useColorModeValue("gray.100", "whiteAlpha.100");
  const skEnd = useColorModeValue("gray.200", "whiteAlpha.200");

  const fetchNotifications = useCallback(
    async (pageNumber: number, reset = false) => {
      const requestId = ++requestRef.current;
      const result = await getNotifications(FILTER_VALUE[filter], pageNumber, paginationLimit);
      if (requestId !== requestRef.current) return;

      const data: Notification[] = result?.data || [];
      setItems((prev) => (reset ? data : [...prev, ...data]));
      setPage(pageNumber);

      if (filter !== "Read") {
        const unread = data.filter((n) => !n.isRead).length;
        setUnreadCount((prev) => (reset ? unread : prev + unread));
      }
    },
    [getNotifications, filter]
  );

  useEffect(() => {
    setLoading(true);
    fetchNotifications(1, true).finally(() => setLoading(false));
  }, [fetchNotifications]);

  const handleLoadMore = async () => {
    setLoadingMore(true);
    try {
      await fetchNotifications(page + 1);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleMarkAsRead = async (id: any) => {
    try {
      setMarkingId(id);
      await markAsReadNotifications(id);
      await fetchNotifications(1, true);
    } finally {
      setMarkingId(null);
    }
  };

  const triggerButton = (
    <Box position="relative" display="inline-flex">
      <IconButton
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
        icon={<BellIcon />}
        isRound
        bg={cSurfaceAlt}
        variant="ghost"
        fontSize="xl"
        color={isOpen ? cAccent : cTextMuted}
        _hover={{
          color: cAccent,
          bg: cSurfaceSoft,
          transform: "rotate(12deg)",
        }}
        _active={{ bg: cSurfaceSoft }}
        transition="all 0.2s"
        border="1px solid"
        borderColor={cBorder}
        onClick={isMobile ? () => setIsOpen(true) : undefined}
      />
      {unreadCount > 0 && (
        <Badge
          pointerEvents="none"
          bg={cDanger}
          color="white"
          borderRadius="full"
          position="absolute"
          top="-3px"
          right="-3px"
          minW="18px"
          h="18px"
          px={1}
          display="flex"
          alignItems="center"
          justifyContent="center"
          fontSize="10px"
          fontWeight="800"
          border="2px solid"
          borderColor={cShell}
        >
          {unreadCount > 99 ? "99+" : unreadCount}
        </Badge>
      )}
    </Box>
  );

  const notificationContent = (
    <Flex direction="column" maxH={isMobile ? "82vh" : "520px"} bg={cSurface}>
      {isMobile && (
        <Flex justify="center" pt={3} pb={1}>
          <Box w="36px" h="4px" borderRadius="full" bg={cBorder} />
        </Flex>
      )}

      <Flex px={{ base: 4, md: 5 }} pt={isMobile ? 2 : 4} pb={3} align="center" justify="space-between">
        <HStack spacing={2}>
          <Text fontSize={{ base: "md", md: "lg" }} fontWeight="800" color={cText}>
            Notifications
          </Text>
          {unreadCount > 0 && (
            <Badge
              bg={cAccentGlow}
              color={cAccent}
              borderRadius="full"
              px={2}
              py={0.5}
              fontSize="11px"
              fontWeight="700"
            >
              {unreadCount} new
            </Badge>
          )}
        </HStack>
      </Flex>

      <Box px={{ base: 4, md: 5 }} pb={3} borderBottom="1px solid" borderColor={cBorder}>
        <HStack
          spacing={1}
          bg={cSurfaceAlt}
          p="4px"
          borderRadius="12px"
          border="1px solid"
          borderColor={cBorder}
        >
          {FILTERS.map((item) => {
            const isActive = filter === item;
            return (
              <Button
                key={item}
                flex={1}
                size="xs"
                h="30px"
                borderRadius="8px"
                fontWeight={isActive ? "700" : "600"}
                bg={isActive ? cSurface : "transparent"}
                color={isActive ? cText : cTextMuted}
                boxShadow={isActive ? "xs" : "none"}
                _hover={{ bg: isActive ? cSurface : cSurfaceSoft, color: cText }}
                transition="all 0.15s"
                onClick={() => setFilter(item)}
              >
                {item}
              </Button>
            );
          })}
        </HStack>
      </Box>

      <Box flex={1} overflowY="auto" className="customScrollBar" px={{ base: 2, md: 3 }} py={2}>
        {loading ? (
          <Flex direction="column" gap={1.5} py={1}>
            {[1, 2, 3, 4].map((n) => (
              <Flex
                key={n}
                align="flex-start"
                gap={3}
                p={3}
                borderRadius="14px"
                bg={cSurfaceAlt}
                border="1px solid"
                borderColor={cBorder}
              >
                <SkeletonCircle size="32px" mt="2px" flexShrink={0} startColor={skStart} endColor={skEnd} />
                <Box flex={1} minW={0}>
                  <Skeleton h="13px" w="72%" rounded="md" mb={2} startColor={skStart} endColor={skEnd} />
                  <Skeleton h="10px" w="95%" rounded="sm" mb={1.5} startColor={skStart} endColor={skEnd} />
                  <Skeleton h="9px" w="28%" rounded="sm" startColor={skStart} endColor={skEnd} />
                </Box>
              </Flex>
            ))}
          </Flex>
        ) : items.length === 0 ? (
          <Flex direction="column" align="center" py={12} px={6} textAlign="center">
            <Flex
              w="56px"
              h="56px"
              mb={3}
              align="center"
              justify="center"
              borderRadius="full"
              bg={cSurfaceAlt}
              border="1px solid"
              borderColor={cBorder}
              color={cTextMuted}
            >
              <BellGlyph size={24} />
            </Flex>
            <Text fontSize="sm" fontWeight="700" color={cText}>
              No notifications
            </Text>
            <Text fontSize="xs" color={cTextMuted} mt={1}>
              New updates will appear here.
            </Text>
          </Flex>
        ) : (
          <Flex direction="column" gap={1}>
            {items.map((n) => {
              const isUnread = !n.isRead;
              return (
                <Flex
                  key={n._id}
                  align="flex-start"
                  gap={3}
                  p={3}
                  borderRadius="14px"
                  bg={isUnread ? cAccentGlow : "transparent"}
                  _hover={{ bg: cSurfaceSoft }}
                  transition="all 0.15s"
                >
                  <Avatar
                    size="sm"
                    mt="2px"
                    name={n.userName || "Notification"}
                    src={n.userAvatar || undefined}
                    border="1px solid"
                    borderColor={cBorder}
                  />
                  <Box flex={1} minW={0}>
                    <Flex justify="space-between" align="flex-start" gap={2}>
                      <Text fontSize="sm" color={cText} lineHeight="1.45" wordBreak="break-word">
                        {n.userName && (
                          <Text as="span" fontWeight="700" color={cText}>
                            {n.userName}{" "}
                          </Text>
                        )}
                        {n.message}
                      </Text>
                      {isUnread && (
                        <Box flexShrink={0} mt="6px" boxSize="8px" borderRadius="full" bg={cAccent} />
                      )}
                    </Flex>
                    <Flex mt={1.5} align="center" justify="space-between" wrap="wrap" gap={2}>
                      <Flex gap={3} fontSize="11px" fontWeight="600" color={cTextMuted}>
                        <Text>{formatDate(n.createdAt)}</Text>
                        {n.type && <Text textTransform="capitalize">{n.type}</Text>}
                      </Flex>
                      {isUnread && (
                        <Button
                          size="xs"
                          variant="ghost"
                          color={cAccent}
                          h="24px"
                          fontWeight="700"
                          borderRadius="full"
                          _hover={{ bg: cAccentGlow }}
                          onClick={() => handleMarkAsRead(n._id)}
                          isLoading={markingId === n._id}
                          loadingText="Marking..."
                        >
                          Mark as read
                        </Button>
                      )}
                    </Flex>
                  </Box>
                </Flex>
              );
            })}

            {notification?.totalPages > page && (
              <Button
                w="100%"
                h="40px"
                mt={1}
                borderRadius="12px"
                variant="ghost"
                color={cAccent}
                fontSize="xs"
                fontWeight="700"
                _hover={{ bg: cAccentGlow }}
                onClick={handleLoadMore}
                isLoading={loadingMore}
                loadingText="Loading..."
              >
                Load more
              </Button>
            )}
          </Flex>
        )}
      </Box>
    </Flex>
  );

  if (isMobile) {
    return (
      <>
        {triggerButton}
        <Drawer isOpen={isOpen} placement="bottom" onClose={() => setIsOpen(false)}>
          <DrawerOverlay bg="blackAlpha.600" backdropFilter="blur(4px)" />
          <DrawerContent
            bg={cSurface}
            borderTopRadius="24px"
            borderTop="1px solid"
            borderColor={cBorder}
            overflow="hidden"
            maxH="85vh"
            boxShadow={cShadow}
          >
            <DrawerBody p={0}>{notificationContent}</DrawerBody>
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  return (
    <Popover
      isOpen={isOpen}
      onOpen={() => setIsOpen(true)}
      onClose={() => setIsOpen(false)}
      placement="bottom-end"
      gutter={10}
      isLazy
    >
      <PopoverTrigger>{triggerButton}</PopoverTrigger>
      <Portal>
        <PopoverContent
          rootProps={{ zIndex: 99999 }}
          w="390px"
          maxW="390px"
          bg={cSurface}
          borderRadius="22px"
          border="1px solid"
          borderColor={cBorder}
          boxShadow={cShadow}
          overflow="hidden"
          _focusVisible={{ outline: "none" }}
        >
          <PopoverBody p={0}>{notificationContent}</PopoverBody>
        </PopoverContent>
      </Portal>
    </Popover>
  );
});

export default NotificationComponent;
