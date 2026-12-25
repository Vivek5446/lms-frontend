"use client";
import {
  Box,
  Button,
  Flex,
  IconButton,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Portal,
  Spinner,
  Text,
} from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatDate } from "../../../../../../component/config/utils/dateUtils";
import { paginationLimit } from "../../../../../../component/config/utils/variable";
import stores from "../../../../../../store/stores";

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

const BellGlyph = ({ size = 20 }: { size?: number }) => (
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

  const fetchNotifications = useCallback(
    async (pageNumber: number, reset = false) => {
      const requestId = ++requestRef.current;
      const result = await getNotifications(FILTER_VALUE[filter], pageNumber, paginationLimit);
      // Ignore responses that arrive after a newer request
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

  return (
    <Popover
      isOpen={isOpen}
      onOpen={() => setIsOpen(true)}
      onClose={() => setIsOpen(false)}
      placement="bottom-end"
      gutter={10}
      isLazy
    >
      <PopoverTrigger>
        <IconButton
          aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
          variant="ghost"
          isRound
          position="relative"
          mr={1}
          w="40px"
          h="40px"
          minW="40px"
          color={isOpen ? "blue.600" : "gray.600"}
          bg={isOpen ? "blue.50" : "transparent"}
          _hover={{ bg: isOpen ? "blue.50" : "gray.100", color: "blue.600" }}
          _active={{ bg: "blue.100" }}
          transition="background 0.2s ease, color 0.2s ease"
          icon={
            <Box as="span" display="inline-flex">
              <BellGlyph />
              {unreadCount > 0 && (
                <Flex
                  position="absolute"
                  top="-6px"
                  right="-6px"
                  minW="16px"
                  h="16px"
                  px="4px"
                  align="center"
                  justify="center"
                  borderRadius="full"
                  bg="red.500"
                  color="white"
                  fontSize="10px"
                  fontWeight="600"
                  border="2px solid white"
                  boxSizing="content-box"
                  lineHeight="1"
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </Flex>
              )}
            </Box>
          }
        />
      </PopoverTrigger>

      <Portal>
        <PopoverContent
          rootProps={{ zIndex: 99999 }}
          w={{ base: "calc(100vw - 24px)", sm: "24rem" }}
          maxW="24rem"
          borderRadius="16px"
          border="1px solid"
          borderColor="gray.100"
          boxShadow="0 16px 40px -12px rgba(15, 23, 42, 0.18)"
          overflow="hidden"
          _focusVisible={{ outline: "none" }}
        >
          <Box px={4} pt={4} pb={3} borderBottom="1px solid" borderColor="gray.100">
            <Text fontSize="md" fontWeight="600" color="gray.800" mb={3}>
              Notifications
            </Text>
            <Flex bg="gray.100" p="3px" borderRadius="10px">
              {FILTERS.map((item) => (
                <Button
                  key={item}
                  flex="1"
                  size="sm"
                  h={{ base: "34px", md: "30px" }}
                  variant="unstyled"
                  borderRadius="8px"
                  fontSize="13px"
                  fontWeight="500"
                  aria-pressed={filter === item}
                  bg={filter === item ? "white" : "transparent"}
                  color={filter === item ? "gray.800" : "gray.500"}
                  boxShadow={filter === item ? "sm" : "none"}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </Button>
              ))}
            </Flex>
          </Box>

          <Box maxH="min(60vh, 24rem)" overflowY="auto" className="customScrollBar">
            {loading ? (
              <Flex justify="center" py={10}>
                <Spinner size="md" color="blue.500" thickness="2px" />
              </Flex>
            ) : items.length === 0 ? (
              <Flex direction="column" align="center" py={10} px={6} textAlign="center">
                <Flex w="56px" h="56px" mb={3} align="center" justify="center" borderRadius="full" bg="gray.50" color="gray.400">
                  <BellGlyph size={26} />
                </Flex>
                <Text fontSize="sm" fontWeight="600" color="gray.700">
                  No notifications
                </Text>
                <Text fontSize="xs" color="gray.500" mt={1}>
                  New updates will appear here.
                </Text>
              </Flex>
            ) : (
              <>
                {items.map((n) => (
                  <Flex
                    key={n._id}
                    gap={3}
                    px={4}
                    py={3}
                    borderBottom="1px solid"
                    borderColor="gray.50"
                    bg={n.isRead ? "white" : "blue.50"}
                    transition="background 0.2s ease"
                    _hover={{ bg: n.isRead ? "gray.50" : "blue.100" }}
                  >
                    <Box w="7px" h="7px" mt="7px" flexShrink={0} borderRadius="full" bg={n.isRead ? "transparent" : "blue.500"} />
                    <Box flex="1" minW={0}>
                      <Text fontSize="sm" color="gray.700" lineHeight="1.5" wordBreak="break-word">
                        {n.userName && (
                          <Text as="span" fontWeight="600" color="gray.900">
                            {n.userName}{" "}
                          </Text>
                        )}
                        {n.message}
                      </Text>
                      <Flex mt={1} align="center" justify="space-between" wrap="wrap" gap={2}>
                        <Flex gap={3} fontSize="xs" color="gray.500">
                          <Text>{formatDate(n.createdAt)}</Text>
                          <Text textTransform="capitalize">{n.type}</Text>
                        </Flex>
                        {!n.isRead && (
                          <Button
                            size="xs"
                            variant="ghost"
                            colorScheme="blue"
                            h={{ base: "30px", md: "24px" }}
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
                ))}

                {notification?.totalPages > page && (
                  <Button
                    w="100%"
                    h="42px"
                    borderRadius={0}
                    variant="ghost"
                    colorScheme="blue"
                    fontSize="13px"
                    onClick={handleLoadMore}
                    isLoading={loadingMore}
                    loadingText="Loading..."
                  >
                    Load more
                  </Button>
                )}
              </>
            )}
          </Box>
        </PopoverContent>
      </Portal>
    </Popover>
  );
});

export default NotificationComponent;
