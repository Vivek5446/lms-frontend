"use client";

import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  Flex,
  HStack,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  Skeleton,
  SkeletonCircle,
  Stack,
  Text,
  Tooltip,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import {
  FiEdit2,
  FiEye,
  FiSearch,
  FiShield,
  FiTrash2,
} from "react-icons/fi";

export type UserStatusMeta = {
  label: string;
  colorScheme: string;
  dotColor: string;
  helperText: string;
};

type MobileUsersListProps = {
  users: any[];
  loading: boolean;
  search: string;
  setSearch: (v: string) => void;
  page: number;
  setPage: (v: number) => void;
  pagination: any;
  muted: string;
  formatRoleLabel: (role: string) => string;
  getUserStatusMeta: (user: any) => UserStatusMeta;
  onView: (user: any) => void;
  onEdit: (user: any) => void;
  onDelete?: (user: any) => void;
  onToggleStatus?: (user: any) => void;
  statusUpdatingId?: string | null;
  canEdit?: boolean;
  canDelete?: boolean;
  canToggleStatus?: boolean;
  isPublicEnrolledUser?: (user: any) => boolean;
};

const MobileUsersList = ({
  users,
  loading,
  search,
  setSearch,
  page,
  setPage,
  pagination,
  muted,
  formatRoleLabel,
  getUserStatusMeta,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  statusUpdatingId,
  canEdit = true,
  canDelete = false,
  canToggleStatus = false,
  isPublicEnrolledUser,
}: MobileUsersListProps) => {
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "whiteAlpha.200");
  const dividerColor = useColorModeValue("gray.100", "gray.700");
  const nameColor = useColorModeValue("gray.800", "white");
  const hoverBorderColor = useColorModeValue("blue.200", "blue.700");

  return (
    <Stack spacing={3}>
      <InputGroup size="sm">
        <InputLeftElement pointerEvents="none" h="38px">
          <Icon as={FiSearch} color={muted} boxSize={4} />
        </InputLeftElement>
        <Input
          h="38px"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search users..."
          bg={cardBg}
          borderColor={borderColor}
          borderRadius="xl"
          fontSize="sm"
        />
      </InputGroup>

      {loading ? (
        <VStack spacing={2.5} align="stretch" w="100%">
          {[1, 2, 3].map((i) => (
            <Box
              key={i}
              bg={cardBg}
              borderWidth="1px"
              borderColor={borderColor}
              borderRadius="xl"
              p={3.5}
              boxShadow="xs"
            >
              <HStack align="center" spacing={3} mb={2.5}>
                <SkeletonCircle size="9" />
                <Box flex="1">
                  <Skeleton height="13px" width="55%" mb={1.5} />
                  <Skeleton height="10px" width="75%" />
                </Box>
                <Skeleton height="18px" width="52px" borderRadius="full" />
              </HStack>
              <HStack spacing={1.5} mb={3}>
                <Skeleton height="18px" width="54px" borderRadius="md" />
                <Skeleton height="18px" width="72px" borderRadius="md" />
              </HStack>
              <Divider borderColor={dividerColor} mb={2.5} />
              <HStack justify="flex-end" spacing={2}>
                <Skeleton height="32px" width="32px" borderRadius="lg" />
                <Skeleton height="32px" width="32px" borderRadius="lg" />
              </HStack>
            </Box>
          ))}
        </VStack>
      ) : users.length === 0 ? (
        <Box
          bg={cardBg}
          borderWidth="1px"
          borderColor={borderColor}
          borderRadius="xl"
          p={5}
          textAlign="center"
        >
          <Text fontSize="sm" color={muted}>
            No users found for this filter.
          </Text>
        </Box>
      ) : (
        <VStack spacing={2.5} align="stretch" w="100%">
          {users.map((user: any) => {
            const statusMeta = getUserStatusMeta(user);
            const isPublicEnrolled = Boolean(isPublicEnrolledUser?.(user));
            const companyName =
              user.company?.name || user.company?.company_name || (!user.companyId ? "No company" : "");

            return (
              <Box
                key={user._id}
                bg={cardBg}
                borderWidth="1px"
                borderColor={borderColor}
                borderRadius="xl"
                p={3.5}
                boxShadow="xs"
                transition="all 0.2s ease"
                _hover={{
                  borderColor: hoverBorderColor,
                  boxShadow: "sm",
                }}
              >
                {/* Card Header */}
                <HStack align="center" spacing={3} mb={2.5}>
                  <Avatar
                    size="sm"
                    name={user.name || "User"}
                    src={user.pic?.url}
                    bgGradient="linear(to-br, blue.400, purple.500)"
                    color="white"
                    fontWeight="bold"
                  />
                  <Box flex="1" minW={0}>
                    <Text
                      fontWeight="700"
                      fontSize="sm"
                      color={nameColor}
                      noOfLines={1}
                    >
                      {user.name || "--"}
                    </Text>
                    <Text fontSize="xs" color={muted} noOfLines={1}>
                      {[user.code, user.email].filter(Boolean).join(" · ") || "No email address"}
                    </Text>
                  </Box>
                  <Badge
                    colorScheme={statusMeta.colorScheme}
                    variant="subtle"
                    borderRadius="full"
                    px={2.5}
                    py={0.5}
                    fontSize="10px"
                    fontWeight="700"
                    flexShrink={0}
                  >
                    {statusMeta.label}
                  </Badge>
                </HStack>

                {/* Metadata Badges */}
                <Flex flexWrap="wrap" gap={1.5} mb={2.5}>
                  <Badge
                    colorScheme="purple"
                    variant="subtle"
                    borderRadius="md"
                    px={2}
                    py={0.5}
                    fontSize="10px"
                    fontWeight="600"
                  >
                    {formatRoleLabel(user.role)}
                  </Badge>
                  {user.department && (
                    <Badge
                      colorScheme="blue"
                      variant="subtle"
                      borderRadius="md"
                      px={2}
                      py={0.5}
                      fontSize="10px"
                      fontWeight="600"
                    >
                      {user.department}
                    </Badge>
                  )}
                  {companyName && (
                    <Badge
                      colorScheme="teal"
                      variant="subtle"
                      borderRadius="md"
                      px={2}
                      py={0.5}
                      fontSize="10px"
                      fontWeight="600"
                    >
                      {companyName}
                    </Badge>
                  )}
                </Flex>

                <Divider borderColor={dividerColor} mb={2.5} />

                {/* Card Footer - Icon Buttons */}
                <Flex justify="space-between" align="center" gap={2}>
                  <Text fontSize="11px" color={muted} noOfLines={1}>
                    {statusMeta.helperText}
                  </Text>

                  <HStack spacing={1.5} flexShrink={0}>
                    <Tooltip label="View Details" hasArrow>
                      <IconButton
                        aria-label="View User"
                        icon={<Icon as={FiEye} boxSize={3.5} />}
                        size="sm"
                        variant="subtle"
                        colorScheme="blue"
                        borderRadius="lg"
                        w="32px"
                        h="32px"
                        onClick={() => onView(user)}
                      />
                    </Tooltip>

                    {canEdit && !isPublicEnrolled && (
                      <Tooltip label="Edit User" hasArrow>
                        <IconButton
                          aria-label="Edit User"
                          icon={<Icon as={FiEdit2} boxSize={3.5} />}
                          size="sm"
                          variant="outline"
                          borderColor={dividerColor}
                          colorScheme="purple"
                          borderRadius="lg"
                          w="32px"
                          h="32px"
                          onClick={() => onEdit(user)}
                        />
                      </Tooltip>
                    )}

                    {canToggleStatus && !isPublicEnrolled && (
                      <Tooltip
                        label={
                          statusMeta.label !== "Inactive"
                            ? "Deactivate"
                            : "Activate"
                        }
                        hasArrow
                      >
                        <IconButton
                          aria-label={
                            statusMeta.label !== "Inactive"
                              ? "Deactivate User"
                              : "Activate User"
                          }
                          icon={<Icon as={FiShield} boxSize={3.5} />}
                          size="sm"
                          variant="outline"
                          borderColor={dividerColor}
                          colorScheme={
                            statusMeta.label !== "Inactive" ? "red" : "green"
                          }
                          borderRadius="lg"
                          w="32px"
                          h="32px"
                          onClick={() => onToggleStatus?.(user)}
                          isLoading={statusUpdatingId === user._id}
                        />
                      </Tooltip>
                    )}

                    {canDelete && !isPublicEnrolled && (
                      <Tooltip label="Delete User" hasArrow>
                        <IconButton
                          aria-label="Delete User"
                          icon={<Icon as={FiTrash2} boxSize={3.5} />}
                          size="sm"
                          variant="outline"
                          borderColor={dividerColor}
                          colorScheme="red"
                          borderRadius="lg"
                          w="32px"
                          h="32px"
                          onClick={() => onDelete?.(user)}
                        />
                      </Tooltip>
                    )}
                  </HStack>
                </Flex>
              </Box>
            );
          })}
        </VStack>
      )}

      <HStack justify="space-between" pt={1}>
        <Button
          size="sm"
          variant="outline"
          borderRadius="lg"
          onClick={() => setPage(Math.max(1, page - 1))}
          isDisabled={page <= 1}
        >
          Prev
        </Button>
        <Text fontSize="xs" fontWeight="500" color={muted}>
          Page {page} of {pagination.totalPages || 1}
        </Text>
        <Button
          size="sm"
          variant="outline"
          borderRadius="lg"
          onClick={() =>
            setPage(Math.min(pagination.totalPages || 1, page + 1))
          }
          isDisabled={page >= (pagination.totalPages || 1)}
        >
          Next
        </Button>
      </HStack>
    </Stack>
  );
};

export default MobileUsersList;
