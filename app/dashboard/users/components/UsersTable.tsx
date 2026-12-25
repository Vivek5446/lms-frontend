"use client";

import StatCard from "@/app/component/common/StatCard/StatCard";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  Flex,
  HStack,
  Icon,
  SimpleGrid,
  Tab,
  TabList,
  Tabs,
  Text,
  Tooltip,
  useBreakpointValue,
  useColorModeValue,
  VStack
} from "@chakra-ui/react";
import {
  FiAward,
  FiCheckCircle,
  FiClock,
  FiMail,
  FiMapPin,
  FiTrendingUp,
  FiUsers
} from "react-icons/fi";
import CustomTable from "../../../component/config/component/CustomTable/CustomTable";
import MobileUsersList from "./MobileUsersList";

const COLORS = ["blue", "purple", "orange", "green", "pink", "cyan", "teal", "red"];

type Props = {
  users: any[];
  stats: any;
  loading: boolean;
  pagination: any;
  search: string;
  setSearch: (v: string) => void;
  page: number;
  setPage: (v: number) => void;
  listTabs: any[];
  listTab: string;
  setListTab: (v: string) => void;
  activeTabIndex: number;
  activeTabLabel: string;
  tableHeadBg: string;
  borderColor: string;
  muted: string;
  onEdit: (user: any) => void;
  onView: (user: any) => void;
  onDelete?: (user: any) => void;
  onToggleStatus?: (user: any) => void;
  statusUpdatingId?: string | null;
  formatRoleLabel: (role: string) => string;
  canEdit?: boolean;
  canDelete?: boolean;
  canToggleStatus?: boolean;
  // User source separation (admin self-signup)
  showUserSourceTabs?: boolean;
  userSourceTab?: "all" | "manual" | "public_enrolled";
  setUserSourceTab?: (v: "all" | "manual" | "public_enrolled") => void;
  isPublicEnrolledUser?: (user: any) => boolean;
  showCompany?: boolean;
  onOpenBulk?: () => void;
  onOpenCreate?: () => void;
  canOpenBulk?: boolean;
  canOpenCreate?: boolean;
  showManagerHierarchy?: boolean;
};

const getUserStatusMeta = (user: any) => {
  if (user?.status === "INACTIVE" || user?.isEnabled === false || user?.is_enabled === false) {
    return {
      label: "Inactive",
      colorScheme: "red",
      dotColor: "red.500",
      helperText: "Login blocked",
    };
  }

  if (user?.status === "ACTIVE" || user?.isActive) {
    return {
      label: "Active",
      colorScheme: "green",
      dotColor: "green.500",
      helperText: "Can access portal",
    };
  }

  return {
    label: "Pending",
    colorScheme: "orange",
    dotColor: "orange.500",
    helperText: "Setup incomplete",
  };
};

const UsersTable = ({
  users,
  stats,
  loading,
  pagination,
  search,
  setSearch,
  page,
  setPage,
  listTabs,
  setListTab,
  activeTabIndex,
  activeTabLabel,
  muted,
  onEdit,
  onView,
  onDelete,
  onToggleStatus,
  statusUpdatingId,
  formatRoleLabel,
  canEdit = true,
  canDelete = false,
  canToggleStatus = false,
  showUserSourceTabs = false,
  userSourceTab = "all",
  setUserSourceTab,
  isPublicEnrolledUser,
  showCompany = false,
  onOpenBulk,
  onOpenCreate,
  canOpenBulk = false,
  canOpenCreate = false,
  showManagerHierarchy = true,
}: Props) => {
  // Statistics calculations handled by backend API

  const tabColor = useColorModeValue("gray.600", "gray.300");
  const noticeColor = useColorModeValue("purple.700", "purple.200");
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColorLight = useColorModeValue("gray.100", "gray.700");
  const statNumberColor = useColorModeValue("gray.800", "white");
  const activeNumberColor = useColorModeValue("green.600", "green.400");
  const pendingNumberColor = useColorModeValue("orange.600", "orange.400");
  const secureNumberColor = useColorModeValue("purple.600", "purple.400");
  const iconBoxBg = useColorModeValue("purple.50", "gray.700");
  const iconBoxDarkBg = useColorModeValue("purple.50", "purple.900");
  const tabListBg = useColorModeValue("gray.50", "gray.700");
  const statsBg = useColorModeValue("blue.50", "blue.900");
  const statsTextColor = useColorModeValue("blue.700", "blue.200");
  const tooltipBg = useColorModeValue("gray.900", "gray.700");
  const tooltipColor = useColorModeValue("white", "white");
  const isCompact = useBreakpointValue({ base: true, lg: false }) ?? false;

  const outlineButtonBorder = useColorModeValue("purple.400", "purple.500");
  const outlineButtonColor = useColorModeValue("purple.600", "purple.300");
  const outlineButtonHoverBg = useColorModeValue("purple.50", "gray.700");
  const gradientFrom = useColorModeValue("blue.600", "blue.400");
  const gradientTo = useColorModeValue("purple.600", "purple.400");

  const columns = [
    {
      headerName: "User",
      key: "name",
      type: "component",
      width: "280px",
      metaData: {
        component: (user: any) => (
          <HStack spacing={3}>
            <Avatar
              size="sm"
              name={user.name || "User"}
              src={user.pic?.url}
              bgGradient="linear(to-br, blue.400, purple.500)"
              color="white"
              fontWeight="bold"
              fontSize="sm"
            />
            <VStack align="start" spacing={0}>
              <Text fontWeight="semibold" fontSize="sm" color={statNumberColor}>
                {user.name || "--"}
              </Text>
              {showCompany && (
                <Text fontSize="xs" color={muted}>
                  {user.company?.company_name || "No company"}
                </Text>
              )}
              <HStack spacing={1}>
                <Icon as={FiMail} boxSize={3} color={muted} />
                <Text fontSize="xs" color={muted}>
                  {[user.code, user.email].filter(Boolean).join(" · ") || "No email"}
                </Text>
              </HStack>
            </VStack>
          </HStack>
        ),
      },
    },
    {
      headerName: "Location",
      key: "department",
      type: "component",
      width: "200px",
      metaData: {
        component: (user: any) => (
          <HStack spacing={1.5} color={muted}>
            <Icon as={FiMapPin} boxSize={3.5} flexShrink={0} />
            <Text fontSize="xs" noOfLines={1}>
              {[user.city, user.state].filter(Boolean).join(", ") || "No location"}
            </Text>
          </HStack>
        ),
      },
    },

    {
      headerName: "Role",
      key: "role",
      type: "component",
      width: "140px",
      metaData: {
        component: (user: any) => (
          <Badge
            variant="subtle"
            colorScheme="purple"
            px={2.5}
            py={1}
            borderRadius="full"
            fontWeight="600"
            fontSize="xs"
            textTransform="capitalize"
          >
            {formatRoleLabel(user.role)}
          </Badge>
        ),
      },
    },
    {
      headerName: "Manager Hierarchy",
      key: "managers",
      type: "component",
      width: "200px",
      metaData: {
        component: (user: any) => {
          const managers = user.managers || [];
          const visibleManagers = managers.slice(0, 3);
          const extraCount = managers.length - 3;

          if (managers.length === 0) {
            return (
              <HStack spacing={1}>
                <Icon as={FiUsers} boxSize={3} color={muted} />
                <Text fontSize="xs" color={muted} fontStyle="italic">
                  No managers assigned
                </Text>
              </HStack>
            );
          }

          return (
            <Tooltip
              hasArrow
              placement="top-start"
              bg={tooltipBg}
              color={tooltipColor}
              p={3}
              borderRadius="xl"
              boxShadow="xl"
              label={
                <VStack align="stretch" spacing={3}>
                  <HStack>
                    <Icon as={FiAward} size={16} />
                    <Text fontWeight="bold" fontSize="sm">
                      Reporting Hierarchy
                    </Text>
                  </HStack>
                  <Divider borderColor="gray.700" />
                  {managers.map((manager: any, index: number) => (
                    <Flex
                      key={`${user._id}-${manager.level}`}
                      justify="space-between"
                      align="center"
                      gap={3}
                    >
                      <HStack spacing={2}>
                        <Badge
                          colorScheme={COLORS[index % COLORS.length]}
                          borderRadius="full"
                          variant="solid"
                          fontSize="xs"
                          px={2}
                        >
                          L{manager.level}
                        </Badge>
                        <Text fontSize="sm">{manager.managerEmail}</Text>
                      </HStack>
                      <Badge
                        size="sm"
                        variant="subtle"
                        colorScheme={manager.status === "ASSIGNED" ? "green" : "orange"}
                      >
                        {manager.status}
                      </Badge>
                    </Flex>
                  ))}
                </VStack>
              }
            >
              <HStack spacing={1.5} cursor="pointer">
                {visibleManagers.map((manager: any, index: number) => (
                  <Badge
                    key={`${user._id}-${manager.level}`}
                    colorScheme={COLORS[index % COLORS.length]}
                    borderRadius="full"
                    px={2.5}
                    py={1}
                    fontSize="xs"
                    variant="subtle"
                  >
                    L{manager.level}
                  </Badge>
                ))}
                {extraCount > 0 && (
                  <Badge
                    variant="solid"
                    colorScheme="gray"
                    borderRadius="full"
                    px={2}
                    fontSize="xs"
                  >
                    +{extraCount}
                  </Badge>
                )}
              </HStack>
            </Tooltip>
          );
        },
      },
    },
    {
      headerName: "Status",
      key: "status",
      type: "component",
      width: "120px",
      metaData: {
        component: (user: any) => {
          const statusMeta = getUserStatusMeta(user);
          const shadowColor =
            statusMeta.colorScheme === "green"
              ? "rgba(72, 187, 120, 0.2)"
              : statusMeta.colorScheme === "red"
                ? "rgba(245, 101, 101, 0.2)"
                : "rgba(237, 137, 54, 0.2)";

          return (
            <VStack align="start" spacing={1}>
              <HStack spacing={1}>
                <Box
                  w="2"
                  h="2"
                  borderRadius="full"
                  bg={statusMeta.dotColor}
                  boxShadow={`0 0 0 2px ${shadowColor}`}
                />
                <Badge
                  variant="subtle"
                  colorScheme={statusMeta.colorScheme}
                  px={2.5}
                  py={1}
                  borderRadius="full"
                  fontSize="xs"
                >
                  {statusMeta.label}
                </Badge>
              </HStack>
              <Text fontSize="10px" color={muted}>
                {statusMeta.helperText}
              </Text>
                {canToggleStatus && !isPublicEnrolledUser?.(user) && (
                  <Button
                    variant="link" size="xs" colorScheme="blue"
                    isLoading={statusUpdatingId === user._id}
                    onClick={(event) => { event.stopPropagation(); onToggleStatus?.(user); }}
                  >
                    {user.status === "INACTIVE" ? "Activate" : "Deactivate"}
                  </Button>
                )}
            </VStack>
          );
        },
      },
    },

    // {
    //   headerName: "Security",
    //   key: "passwordStatus",
    //   type: "component",
    //   width: "120px",
    //   metaData: {
    //     component: (user: any) => (
    //       <Tooltip
    //         label="Phone number + OTP authentication"
    //         hasArrow
    //       >
    //         <Badge
    //           variant="solid"
    //           colorScheme="green"
    //           px={2.5}
    //           py={1}
    //           borderRadius="full"
    //           fontSize="xs"
    //         >
    //           <HStack spacing={1}>
    //             <Icon as={FiShield} boxSize={3} />
    //             <Text>Phone OTP</Text>
    //           </HStack>
    //         </Badge>
    //       </Tooltip>
    //     ),
    //   },
    // },
    {
      headerName: "Actions",
      key: "table-actions",
      type: "table-actions",
      width: "100px",
      props: {
        row: { minW: 100, textAlign: "center" },
        column: { textAlign: "center" },
      },
    },
  ];
  const tableColumns = showManagerHierarchy
    ? columns
    : columns.filter((column) => column.key !== "managers");

  return (
    <VStack spacing={{ base: 3.5, md: 5 }} align="stretch">
      {/* Statistics Cards */}
      <SimpleGrid columns={{ base: 2, md: 3 }} spacing={{ base: 2.5, md: 4 }}>
        <StatCard
          label="Total Users"
          value={stats?.total || 0}
          helper={search ? `Matching ${activeTabLabel}` : activeTabLabel}
          icon={FiTrendingUp}
          colorScheme="blue"
        />
        <StatCard
          label="Active Users"
          value={stats?.active || 0}
          helper={`${stats?.total > 0 ? ((stats.active / stats.total) * 100).toFixed(1) : "0"}% active rate`}
          icon={FiCheckCircle}
          colorScheme="green"
        />
        <Box gridColumn={{ base: "span 2", md: "auto" }}>
          <StatCard
            label="Pending / Inactive"
            value={(stats?.pending || 0) + (stats?.inactive || 0)}
            helper={stats?.inactive > 0 ? `${stats.inactive} deactivated, ${stats.pending} pending` : "Awaiting activation"}
            icon={FiClock}
            colorScheme="orange"
          />
        </Box>
      </SimpleGrid>

      {/* Tabs & Count Bar */}
      {(listTabs.length > 1 || showUserSourceTabs) && (
        <Box
          bg={cardBg}
          borderWidth="1px"
          borderColor={borderColorLight}
          borderRadius={{ base: "xl", md: "2xl" }}
          px={{ base: 3, md: 4 }}
          py={{ base: 2.5, md: 3 }}
          boxShadow="xs"
        >
          <Flex
            justify="space-between"
            align={{ base: "stretch", sm: "center" }}
            w="100%"
            direction={{ base: "column", sm: "row" }}
            gap={3}
          >
            {listTabs.length > 1 ? (
              <Tabs
                variant="soft-rounded"
                colorScheme="blue"
                size="sm"
                index={activeTabIndex}
                onChange={(index) => {
                  setListTab(listTabs[index]?.value || "user");
                  setPage(1);
                }}
              >
                <TabList
                  gap={1.5}
                  flexWrap="nowrap"
                  overflowX="auto"
                  bg={tabListBg}
                  p={1}
                  borderRadius="xl"
                  sx={{
                    scrollbarWidth: "none",
                    "&::-webkit-scrollbar": { display: "none" },
                  }}
                >
                  {listTabs.map((tab) => (
                    <Tab
                      key={tab.value}
                      _selected={{
                        bg: "#4F46E5",
                        color: "white",
                        boxShadow: "xs",
                      }}
                      borderRadius="lg"
                      px={{ base: 3, md: 4 }}
                      py={1.5}
                      fontSize={{ base: "xs", md: "sm" }}
                      fontWeight="600"
                      transition="all 0.15s"
                      color={tabColor}
                      whiteSpace="nowrap"
                    >
                      {tab.label}
                    </Tab>
                  ))}
                </TabList>
              </Tabs>
            ) : (
              <Box />
            )}

            <Box
              bg={statsBg}
              px={3}
              py={1}
              borderRadius="full"
              alignSelf={{ base: "flex-start", sm: "center" }}
            >
              <Text fontSize="xs" fontWeight="600" color={statsTextColor}>
                {pagination.total} {activeTabLabel.toLowerCase().replace(/s$/, pagination.total === 1 ? "" : "s")}
              </Text>
            </Box>
          </Flex>
        </Box>
      )}

        {/* User Source Sub-filter for Admin (Manually Created vs Public Enrolled) */}
        {showUserSourceTabs && (
          <Box mb={4}>
            <HStack spacing={2} flexWrap="wrap">
              <Text fontSize="xs" color={muted} fontWeight="medium" mr={1}>
                Show:
              </Text>
              {([
                { value: "all", label: "All Users" },
                { value: "manual", label: "Manually Created" },
                { value: "public_enrolled", label: "Public Course Enrolled" },
              ] as const).map((opt) => (
                <Button
                  key={opt.value}
                  size="xs"
                  borderRadius="full"
                  variant={userSourceTab === opt.value ? "solid" : "outline"}
                  colorScheme={opt.value === "public_enrolled" ? "purple" : "blue"}
                  onClick={() => {
                    setUserSourceTab?.(opt.value);
                    setPage(1);
                  }}
                >
                  {opt.label}
                </Button>
              ))}
            </HStack>
            {userSourceTab === "public_enrolled" && (
              <Box
                mt={2}
                px={3}
                py={2}
                bg={iconBoxDarkBg}
                borderRadius="xl"
                borderLeft="3px solid"
                borderColor="purple.400"
              >
                <Text fontSize="xs" color={noticeColor}>
                  ⚠️ These users self-enrolled via public course access. You can view their profiles but cannot edit or delete them.
                </Text>
              </Box>
            )}
          </Box>
        )}

        {!isCompact ? (
          <CustomTable
            title="Users"
            data={users}
            columns={tableColumns}
            loading={loading}
            actions={{
              actionBtn: {
                isReadOnly: isPublicEnrolledUser,
                addKey: {
                  showAddButton: false,
                },
                editKey: {
                  showEditButton: canEdit,
                  title: "Edit User",
                  function: (user: any) => {
                    // Block edit for public-enrolled users
                    if (isPublicEnrolledUser?.(user)) return;
                    onEdit(user);
                  },
                },
                viewKey: {
                  showViewButton: true,
                  title: "View User",
                  function: (user: any) => onView(user),
                },
                deleteKey: {
                  showDeleteButton: canDelete,
                  title: "Delete User",
                  function: (user: any) => {
                    // Block delete for public-enrolled users
                    if (isPublicEnrolledUser?.(user)) return;
                    onDelete?.(user);
                  },
                },
              },
              search: {
                show: true,
                placeholder: "Search...",
                searchValue: search,
                onSearchChange: (event: any) => {
                  setSearch(event.target.value);
                  setPage(1);
                },
              },
              resetData: {
                show: true,
                text: "Clear Filters",
                function: () => {
                  setSearch("");
                  setPage(1);
                },
              },
              pagination: {
                show: true,
                currentPage: page,
                totalPages: pagination.totalPages || 1,
                onClick: (nextPage: number) => setPage(nextPage),
              },
            }}
          />
        ) : (
          <MobileUsersList
            users={users}
            loading={loading}
            search={search}
            setSearch={setSearch}
            page={page}
            setPage={setPage}
            pagination={pagination}
            muted={muted}
            formatRoleLabel={formatRoleLabel}
            getUserStatusMeta={getUserStatusMeta}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
            onToggleStatus={onToggleStatus}
            statusUpdatingId={statusUpdatingId}
            canEdit={canEdit}
            canDelete={canDelete}
            canToggleStatus={canToggleStatus}
            isPublicEnrolledUser={isPublicEnrolledUser}
          />
        )}
    </VStack>
  );
};

export default UsersTable;
