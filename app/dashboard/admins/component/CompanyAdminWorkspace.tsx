"use client";

import {
  Alert,
  AlertDescription,
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertIcon,
  AlertTitle,
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  CardHeader,
  Flex,
  GridItem,
  GridItemProps,
  Heading,
  HStack,
  IconButton,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Radio,
  RadioGroup,
  SimpleGrid,
  SystemProps,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  Tooltip,
  useColorModeValue,
  useToast,
  VStack
} from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiBookOpen,
  FiBriefcase,
  FiCheckCircle,
  FiEdit2,
  FiGlobe,
  FiInfo,
  FiLock,
  FiMail,
  FiMapPin,
  FiMoreVertical,
  FiPlus,
  FiShield,
  FiTrash2,
  FiUnlock,
  FiUsers
} from "react-icons/fi";
import CommonDrawer from "../../../component/common/Drawer/CommonDrawer";
import ConfirmationModal from "../../../component/common/ConfirmationModal/ConfirmationModal";
import StatCard from "../../../component/common/StatCard/StatCard";
import { getApiErrorMessage } from "../../../config/utils/apiError";
import { normalizePhoneNumber } from "../../../config/utils/phone";
import { readFileAsBase64 } from "../../../config/utils/utils";
import stores from "../../../store/stores";
import UsersView from "../../users/UsersView";
import UserDrawer from "../../users/components/UserDrawer";
import CompanyForm from "./CompanyForm";
import UserTable from "./users/UserTable";
import { IconType } from "react-icons";

const emptyManager = (level: number) => ({ level, selectedManager: null });
const parseManagerLevel = (role: string) => {
  const match = String(role || "").trim().toLowerCase().match(/^l(\d+)-manager$/i);
  return match ? Number(match[1]) : null;
};
const getRequiredManagerLevels = (role: string, maxLevel: number) => {
  const normalizedRole = String(role || "").trim().toLowerCase();
  if (!normalizedRole || normalizedRole === "admin" || normalizedRole === "superadmin" || normalizedRole === "departmenthead") {
    return [];
  }

  const managerLevel = parseManagerLevel(normalizedRole);
  const startLevel = managerLevel ? managerLevel + 1 : 1;
  if (startLevel > maxLevel) {
    return [];
  }

  return Array.from({ length: maxLevel - startLevel + 1 }, (_, index) => index + startLevel);
};
const reconcileManagersForRole = (role: string, managers: any[], maxLevel: number) => {
  const managerMap = new Map<number, any>();
  managers.forEach((manager) => managerMap.set(Number(manager.level), manager));
  return getRequiredManagerLevels(role, maxLevel).map((level) => managerMap.get(level) || emptyManager(level));
};
const createMemberForm = (companyId: string, role = "admin") => ({
  code: "",
  profileId: "",
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  pic: { file: null, isAdd: 0, isDeleted: 0, url: "" },
  mobileNumber: "",
  department: "",
  city: "",
  state: "",
  designation: "",
  joiningDate: "",
  dateOfBirth: "",
  gender: "",
  role,
  companyId,
  companyName: "",
  companyManagerLevels: 0,
  createCompany: false,
  resendSetupEmail: false,
  managers: [],
});
const isRealFile = (value: unknown): value is File => typeof File !== "undefined" && value instanceof File;
type CompanyStatusScope = "company_admin" | "all_users";



interface InfoRowProps {
  label: string;
  value: string;
  icon: IconType;
  isMono?: boolean;
  gridColumn?: GridItemProps["colSpan"] | SystemProps["gridColumn"];
}

function InfoRow({ label, value, icon: Icon, isMono, gridColumn }: InfoRowProps) {
  const isEmpty = !value || value === "—";

  return (
    <GridItem colSpan={typeof gridColumn === "number" ? gridColumn : undefined} sx={typeof gridColumn === "object" ? { gridColumn } : undefined} minW={0}>
      <HStack
        align="flex-start"
        spacing={3}
        p={{ base: 3, md: 3.5 }}
        borderRadius="lg"
        bg={{ base: "blackAlpha.200", md: "transparent" }}
        _dark={{ bg: { base: "whiteAlpha.50", md: "transparent" } }}
        border="1px solid"
        borderColor={{ base: "blackAlpha.100", md: "transparent" }}
        h="full"
      >
        <Flex
          align="center"
          justify="center"
          w={8}
          h={8}
          borderRadius="md"
          bg="blackAlpha.100"
          _dark={{ bg: "whiteAlpha.100" }}
          flexShrink={0}
          mt={0.5}
        >
          <Icon size={15} />
        </Flex>

        <Box flex={1} minW={0}>
          <Text
            fontSize="xs"
            fontWeight="600"
            textTransform="uppercase"
            letterSpacing="0.04em"
            opacity={0.65}
            mb={0.5}
          >
            {label}
          </Text>
          <Text
            fontSize="sm"
            fontWeight="500"
            fontFamily={isMono ? "mono" : undefined}
            color={isEmpty ? "gray.400" : undefined}
            lineHeight="1.45"
            overflowWrap="anywhere"
            wordBreak="break-word"
          >
            {value}
          </Text>
        </Box>
      </HStack>
    </GridItem>
  );
}


const CompanyAdminWorkspace = ({
  company,
  onBack,
  onCompanyRefresh,
}: {
  company: any;
  onBack: () => void;
  onCompanyRefresh: () => Promise<any>;
}) => {
  const router = useRouter();
  const toast = useToast();
  const surfaceBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const mutedText = useColorModeValue("gray.500", "gray.400");
  const cardBg = useColorModeValue("white", "gray.800");

  const {
    userStore: { createManagedUser, updateManagedUser, deleteManagedUser },
    auth: { user: currentUser },
    companyStore: { deleteManagedCompany, setSelectedCompanyId, updateManagedCompany },
  } = stores;

  const [adminRefreshKey, setAdminRefreshKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [drawerState, setDrawerState] = useState<any>({
    type: "admin-add",
    isOpen: false,
    data: null,
  });
  const [activeTab, setActiveTab] = useState(0);
  const [isEditCompanyOpen, setIsEditCompanyOpen] = useState(false);
  const [isDeleteCompanyOpen, setIsDeleteCompanyOpen] = useState(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [statusActionScope, setStatusActionScope] = useState<CompanyStatusScope>("company_admin");
  const cancelStatusRef = useRef<HTMLButtonElement | null>(null);
  const showToast = (options: any) =>
    toast({
      position: "top-right",
      isClosable: true,
      ...options,
    });
  const isCompanyInactive = company?.is_active === false;
  const companyRestrictionMessage = `${company?.company_name || "This company"} is inactive. Management actions are disabled until the company is reactivated. User login access depends on each account's status.`;
  const companyStatusActionLabel = isCompanyInactive ? "Activate" : "Deactivate";
  const currentRole = String(currentUser?.role || currentUser?.userType || "").trim().toLowerCase();
  const isSuperadmin = currentRole === "superadmin";
  const isDepartmentHead = currentRole === "departmenthead";
  const memberTabs = isDepartmentHead ? [] : isSuperadmin ? ["admin", "departmenthead"] : ["departmenthead"];
  const usersTabIndex = memberTabs.length;
  const isUsersTab = activeTab === usersTabIndex;
  const defaultMemberRole = memberTabs[activeTab] || "departmenthead";
  const memberForm = drawerState.data || createMemberForm(company._id, defaultMemberRole);
  const openMemberCreate = (memberRole = defaultMemberRole) =>
    setDrawerState({
      type: "admin-add",
      isOpen: true,
      data: createMemberForm(company._id, memberRole === "admin" && !isSuperadmin ? "departmenthead" : memberRole),
    });

  const refreshAll = async () => {
    await onCompanyRefresh();
    setAdminRefreshKey((prev) => prev + 1);
  };

  const openStatusDialog = () => {
    setStatusActionScope("company_admin");
    setIsStatusDialogOpen(true);
  };

  const closeStatusDialog = () => {
    setIsStatusDialogOpen(false);
    setStatusActionScope("company_admin");
  };

  const handleAddSubmit = async (formData: any) => {
    try {
      setLoading(true);
      const payload = { ...formData, mobileNumber: normalizePhoneNumber(formData.mobileNumber), companyId: company._id };

      if (payload.pic?.isDeleted) {
        payload.pic = {
          isDeleted: 1,
          isAdd: 0,
        };
      }

      if (isRealFile(payload.pic?.file)) {
        const buffer = await readFileAsBase64(payload.pic.file);
        payload.pic = {
          buffer,
          filename: payload.pic.file.name,
          type: payload.pic.file.type,
          isAdd: 1,
          isDeleted: payload.pic?.isDeleted || 0,
        };
      }

      await createManagedUser({
        ...payload,
      });
      await refreshAll();
      setDrawerState({ type: "admin-add", isOpen: false, data: null });

      showToast({
        title: "Member added",
        description: `${formData.name} now belongs to ${company.company_name}.`,
        status: "success",
        duration: 4000,
      });
    } catch (err: any) {
      showToast({
        title: "Failed to create member",
        description: getApiErrorMessage(err, "Please review the member details and try again."),
        status: "error",
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditSubmit = async (values: any) => {
    try {
      setLoading(true);
      const { originalMobileNumber, hadDesignation, ...fields } = values;
      const payload = { ...fields, mobileNumber: normalizePhoneNumber(values.mobileNumber), companyId: company._id };
      if (payload.mobileNumber === originalMobileNumber) delete payload.mobileNumber;
      if (!hadDesignation && !payload.designation?.trim()) delete payload.designation;
      if (!payload.gender) delete payload.gender;
      delete payload.managers;

      if (payload.pic?.isDeleted) {
        payload.pic = {
          isDeleted: 1,
          isAdd: 0,
        };
      }

      if (isRealFile(payload.pic?.file)) {
        const buffer = await readFileAsBase64(payload.pic.file);
        payload.pic = {
          buffer,
          filename: payload.pic.file.name,
          type: payload.pic.file.type,
          isAdd: 1,
          isDeleted: payload.pic?.isDeleted || 0,
        };
      }

      await updateManagedUser(values.id || values._id, payload);

      await refreshAll();
      setDrawerState({ type: "admin-add", isOpen: false, data: null });

      showToast({
        title: "Member updated",
        description: `${values.name} has been updated successfully.`,
        status: "success",
        duration: 4000,
      });
    } catch (err: any) {
      showToast({
        title: "Failed to update member",
        description: getApiErrorMessage(err),
        status: "error",
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const memberRoleOptions = [
    ...(isSuperadmin ? [{ label: "Admin", value: "admin" }] : []),
    { label: "Department Head", value: "departmenthead" },
  ];

  const updateRole = (nextRole: string) => {
    setDrawerState((prev: any) => ({
      ...prev,
      data: {
        ...(prev.data || createMemberForm(company._id, nextRole)),
        role: nextRole,
        resendSetupEmail: nextRole !== "admin" && nextRole !== "departmenthead",
        managers: reconcileManagersForRole(nextRole, prev.data?.managers || [], 0),
      },
    }));
  };

  const setManagerSelection = (index: number, selectedManager: any) =>
    setDrawerState((prev: any) => ({
      ...prev,
      data: {
        ...prev.data,
        managers: (prev.data?.managers || []).map((manager: any, managerIndex: number) =>
          managerIndex === index ? { ...manager, selectedManager: selectedManager || null } : manager
        ),
      },
    }));

  const openUsersManagement = () => {
    if (isCompanyInactive) {
      showToast({
        title: "Company is inactive",
        description: companyRestrictionMessage,
        status: "warning",
        duration: 4000,
      });
      return;
    }
    setSelectedCompanyId(company._id);
    router.push("/dashboard/users");
  };

  const openAssignedCourses = () => {
    if (isCompanyInactive) {
      showToast({
        title: "Company is inactive",
        description: companyRestrictionMessage,
        status: "warning",
        duration: 4000,
      });
      return;
    }
    setSelectedCompanyId(company._id);
    router.push("/dashboard/course/assigned");
  };

  const handleCompanyStatusToggle = async () => {
    const selectedScope = statusActionScope;
    try {
      setLoading(true);
      const response = await stores.companyStore.updateManagedCompanyStatus(
        company._id,
        Boolean(isCompanyInactive),
        selectedScope
      );

      await refreshAll();
      closeStatusDialog();
      showToast({
        title:
          selectedScope === "all_users"
            ? isCompanyInactive
              ? "Company and users activated"
              : "Company and users deactivated"
            : isCompanyInactive
              ? "Company admin activated"
              : "Company admin deactivated",
        description:
          response?.data?.message ||
          (selectedScope === "all_users"
            ? isCompanyInactive
              ? `${company.company_name} and all company users have been activated.`
              : `${company.company_name} and all company users have been deactivated.`
            : isCompanyInactive
              ? `${company.company_name} can now resume management activities. User account statuses were left unchanged.`
              : `${company.company_name} management access has been deactivated. User account statuses were left unchanged.`),
        status: "success",
        duration: 4000,
      });
    } catch (err: any) {
      showToast({
        title: "Unable to update company status",
        description: getApiErrorMessage(err),
        status: "error",
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCompanyEditSubmit = async (values: any) => {
    try {
      setLoading(true);

      const existingLogoUrl = company?.logo?.url || "";
      const nextLogo = values?.logo || {};
      const nextFile = nextLogo?.file;
      const removedExistingLogo = !nextFile && !nextLogo?.url && Boolean(existingLogoUrl);
      const shouldReplaceLogo = isRealFile(nextFile);

      const companyDetails: any = {
        company_name: values.company_name,
        companyCode: values.companyCode,
        companyType: values.companyType,
        tenantSlug: values.tenantSlug || values.company_name,
        customDomain: values.customDomain,
        companyEmail: values.companyEmail,
        managerLevels: Number(values.managerLevels) || 0,
        mobileNo: values.mobileNo,
        bio: values.bio,
        departments: values.departments
          ? values.departments.split(",").map((d: string) => d.trim()).filter(Boolean)
          : [],
        primaryThemeColor: values.primaryThemeColor,
        addressInfo: values.addressInfo || [],
        deletedFiles: removedExistingLogo && existingLogoUrl ? [existingLogoUrl] : [],
        isLogoEdit: shouldReplaceLogo,
      };

      if (shouldReplaceLogo) {
        const buffer = await readFileAsBase64(nextFile);
        companyDetails.logo = {
          buffer,
          filename: nextFile.name,
          type: nextFile.type,
        };
      } else if (removedExistingLogo) {
        companyDetails.logo = null;
      }

      const response = await updateManagedCompany(company._id, { companyDetails });

      await refreshAll();
      setIsEditCompanyOpen(false);

      showToast({
        title: "Company updated",
        description: response?.data?.message || `${values.company_name} has been updated successfully.`,
        status: "success",
        duration: 4000,
      });
    } catch (err: any) {
      showToast({
        title: "Failed to update company",
        description: getApiErrorMessage(err, "Please review the company details and try again."),
        status: "error",
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleMemberDelete = async () => {
    const targetUserId = drawerState?.data?._id;
    if (!targetUserId) {
      return;
    }

    try {
      setLoading(true);
      const response = await deleteManagedUser(targetUserId);
      await refreshAll();
      setDrawerState({ type: "admin-add", isOpen: false, data: null });
      showToast({
        title: "Member deleted",
        description: response?.message || "Member deleted successfully.",
        status: "success",
        duration: 4000,
      });
    } catch (err: any) {
      showToast({
        title: "Unable to delete member",
        description: getApiErrorMessage(err),
        status: "error",
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCompanyDelete = async () => {
    try {
      setLoading(true);
      const response = await deleteManagedCompany(company._id);
      setSelectedCompanyId("");
      await onCompanyRefresh();
      setIsDeleteCompanyOpen(false);
      onBack();
      showToast({
        title: "Company deleted",
        description: response?.data?.message || `${company.company_name} has been deleted successfully.`,
        status: "success",
        duration: 4000,
      });
    } catch (err: any) {
      showToast({
        title: "Unable to delete company",
        description: getApiErrorMessage(err),
        status: "error",
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const addressText = company?.addressInfo?.[0]
    ? [
        company.addressInfo[0].address,
        company.addressInfo[0].city,
        company.addressInfo[0].state,
        company.addressInfo[0].country,
        company.addressInfo[0].pinCode,
      ]
        .filter(Boolean)
        .join(", ")
    : "—";

  // Get initials for avatar
  const getInitials = (name: string) => {
    return name
      ?.split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "CO";
  };

  return (
    <Box minH="100vh" bg="transparent" p={0}>
        <VStack spacing={{ base: 2.5, md: 4 }} align="stretch">
          {isCompanyInactive ? (
            <Alert status="warning" borderRadius={{ base: "xl", md: "2xl" }} alignItems="start" py={2.5} px={3}>
              <AlertIcon mt={0.5} />
              <Box>
                <AlertTitle fontSize="sm">Management is paused for this company</AlertTitle>
                <AlertDescription fontSize="xs">{companyRestrictionMessage}</AlertDescription>
              </Box>
            </Alert>
          ) : null}

          {/* Header Section - Compact & Modern */}
          <Box
            bg={surfaceBg}
            borderWidth="1px"
            borderColor={borderColor}
            borderRadius={{ base: "xl", md: "2xl" }}
            px={{ base: 3, md: 5 }}
            py={{ base: 2.5, md: 3.5 }}
            boxShadow="xs"
          >
            <Flex direction="row" justify="space-between" align="center" gap={{ base: 2, md: 4 }}>
              <HStack spacing={{ base: 2.5, md: 3 }} minW={0} flex={1}>
                <IconButton
                  aria-label="Go back"
                  icon={<FiArrowLeft size={16} />}
                  size="sm"
                  w={{ base: "32px", md: "36px" }}
                  h={{ base: "32px", md: "36px" }}
                  onClick={onBack}
                  borderRadius="lg"
                  bg={useColorModeValue("gray.50", "whiteAlpha.100")}
                  color={useColorModeValue("gray.600", "gray.300")}
                  borderWidth="1px"
                  borderColor={borderColor}
                  _hover={{ bg: useColorModeValue("gray.100", "whiteAlpha.200") }}
                  flexShrink={0}
                />
                <Avatar
                  size="sm"
                  name={company?.company_name}
                  src={company?.logo?.url}
                  bgGradient="linear(to-br, blue.500, teal.500)"
                  color="white"
                  fontWeight="bold"
                  borderRadius="lg"
                  flexShrink={0}
                />
                <Box minW={0} flex={1}>
                  <Heading
                    size={{ base: "sm", md: "md" }}
                    fontWeight="700"
                    letterSpacing="-0.01em"
                    lineHeight="1.2"
                    noOfLines={1}
                  >
                    {company?.company_name}
                  </Heading>
                  <HStack spacing={1.5} mt={0.5} display={{ base: "none", sm: "flex" }}>
                    <Badge colorScheme="blue" variant="subtle" borderRadius="full" px={2} py={0.5} fontSize="10px">
                      {company?.companyType || "Company"}
                    </Badge>
                    <Badge
                      colorScheme={company?.is_active ? "green" : "red"}
                      variant="subtle"
                      borderRadius="full"
                      px={2}
                      py={0.5}
                      fontSize="10px"
                    >
                      {company?.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </HStack>
                </Box>
              </HStack>

              <Flex align="center" justify="flex-end" gap={2} flexShrink={0}>
                <HStack spacing={2} display={{ base: "none", xl: "flex" }}>
                  <Button
                    variant="outline"
                    size="sm"
                    h="34px"
                    borderRadius="lg"
                    leftIcon={<FiEdit2 size={14} />}
                    onClick={() => setIsEditCompanyOpen(true)}
                  >
                    Edit Company
                  </Button>
                  <Button
                    size="sm"
                    h="34px"
                    borderRadius="lg"
                    colorScheme={company?.is_active ? "red" : "green"}
                    variant={company?.is_active ? "outline" : "solid"}
                    onClick={openStatusDialog}
                    isLoading={loading}
                  >
                    {company?.is_active ? "Deactivate" : "Activate"}
                  </Button>
                  <Button
                    size="sm"
                    h="34px"
                    borderRadius="lg"
                    colorScheme="red"
                    variant="ghost"
                    onClick={() => setIsDeleteCompanyOpen(true)}
                    isLoading={loading && isDeleteCompanyOpen}
                  >
                    Delete
                  </Button>
                </HStack>

                {/* Mobile compact icon buttons */}
                <HStack spacing={1.5} display={{ base: "flex", sm: "none" }}>
                  <Tooltip label="Assigned Courses" hasArrow>
                    <IconButton
                      aria-label="Assigned Courses"
                      icon={<FiBookOpen size={15} />}
                      variant="outline"
                      size="sm"
                      w="34px"
                      h="34px"
                      borderRadius="lg"
                      onClick={openAssignedCourses}
                      isDisabled={isCompanyInactive}
                    />
                  </Tooltip>
                  <Tooltip label={isUsersTab ? "Manage Users" : "Add Member"} hasArrow>
                    <IconButton
                      aria-label={isUsersTab ? "Manage Users" : "Add Member"}
                      icon={<FiPlus size={16} />}
                      bg="#4F46E5"
                      color="white"
                      _hover={{ bg: "#4338CA" }}
                      size="sm"
                      w="34px"
                      h="34px"
                      borderRadius="lg"
                      onClick={() =>
                        isUsersTab ? openUsersManagement() : openMemberCreate()
                      }
                      isDisabled={isCompanyInactive}
                    />
                  </Tooltip>
                </HStack>

                {/* Tablet & Desktop primary buttons */}
                <HStack spacing={2} display={{ base: "none", sm: "flex" }}>
                  <Tooltip label="Assigned Courses" placement="top">
                    <Button
                      variant="outline"
                      size="sm"
                      h="34px"
                      borderRadius="lg"
                      leftIcon={<FiBookOpen size={14} />}
                      onClick={openAssignedCourses}
                      isDisabled={isCompanyInactive}
                    >
                      Courses
                    </Button>
                  </Tooltip>
                  <Button
                    bg="#4F46E5"
                    color="white"
                    _hover={{ bg: "#4338CA" }}
                    size="sm"
                    h="34px"
                    borderRadius="lg"
                    leftIcon={<FiPlus size={14} />}
                    onClick={() =>
                      isUsersTab
                        ? openUsersManagement()
                        : openMemberCreate()
                    }
                    isDisabled={isCompanyInactive}
                  >
                    {isUsersTab
                      ? "Manage Users"
                      : "Add Member"}
                  </Button>
                </HStack>

                <Box display={{ base: "block", xl: "none" }}>
                  <Menu placement="bottom-end">
                    <MenuButton
                      as={IconButton}
                      aria-label="Company actions"
                      icon={<FiMoreVertical size={15} />}
                      size="sm"
                      h="34px"
                      w="34px"
                      variant="outline"
                      borderRadius="lg"
                    />
                    <MenuList fontSize="sm" borderRadius="xl" shadow="lg">
                      <MenuItem icon={<FiEdit2 />} onClick={() => setIsEditCompanyOpen(true)}>
                        Edit Company
                      </MenuItem>
                      <MenuItem
                        icon={company?.is_active ? <FiLock /> : <FiUnlock />}
                        color={company?.is_active ? "red.500" : "green.500"}
                        onClick={openStatusDialog}
                      >
                        {company?.is_active ? "Deactivate Company" : "Activate Company"}
                      </MenuItem>
                      <MenuItem
                        icon={<FiTrash2 />}
                        color="red.500"
                        onClick={() => setIsDeleteCompanyOpen(true)}
                      >
                        Delete Company
                      </MenuItem>
                    </MenuList>
                  </Menu>
                </Box>
              </Flex>
            </Flex>
          </Box>

          {/* Stats Row - Modern Cards */}
          <SimpleGrid columns={{ base: 2, sm: 2, lg: 4 }} spacing={{ base: 2, md: 4 }}>
            <StatCard
              label="TOTAL USERS"
              value={company?.userCount || 0}
              icon={FiUsers}
              helper={`${company?.activeUserCount || 0} active`}
              colorScheme="blue"
            />
            <StatCard
              label="DEPARTMENTS"
              value={company?.departments?.length || 0}
              icon={FiBriefcase}
              colorScheme="purple"
            />
            <StatCard
              label="MANAGER LEVELS"
              value={Number(company?.managerLevels) > 0 ? company.managerLevels : "Disabled"}
              icon={FiShield}
              colorScheme="teal"
            />
            <StatCard
              label="COMPANY CODE"
              value={company?.companyCode || "—"}
              icon={FiCheckCircle}
              colorScheme="orange"
            />
          </SimpleGrid>

          {/* Tabs and Tables - Clean Design */}
          <Box>
            <Tabs
              variant="enclosed-colored"
              colorScheme="blue"
              index={activeTab}
              onChange={(index) => setActiveTab(index)}
              size="md"
            >
              <TabList borderBottom="1px solid" borderColor={borderColor} mb={{ base: 2.5, md: 4 }} gap={1} overflowX="auto">
                {isSuperadmin && (
                  <Tab
                    _selected={{ color: "brand.500", borderBottom: "2px solid", borderBottomColor: "brand.500", fontWeight: "700" }}
                    fontSize={{ base: "xs", md: "sm" }}
                    px={{ base: 3, md: 4 }}
                    py={{ base: 2, md: 2.5 }}
                    fontWeight="500"
                    whiteSpace="nowrap"
                  >
                    Admins
                  </Tab>
                )}
                {!isDepartmentHead && (
                  <Tab
                    _selected={{ color: "brand.500", borderBottom: "2px solid", borderBottomColor: "brand.500", fontWeight: "700" }}
                    fontSize={{ base: "xs", md: "sm" }}
                    px={{ base: 3, md: 4 }}
                    py={{ base: 2, md: 2.5 }}
                    fontWeight="500"
                    whiteSpace="nowrap"
                  >
                    Department Heads
                  </Tab>
                )}
                <Tab
                  _selected={{ color: "brand.500", borderBottom: "2px solid", borderBottomColor: "brand.500", fontWeight: "700" }}
                  fontSize={{ base: "xs", md: "sm" }}
                  px={{ base: 3, md: 4 }}
                  py={{ base: 2, md: 2.5 }}
                  fontWeight="500"
                  whiteSpace="nowrap"
                >
                  Users
                </Tab>
              </TabList>

              <TabPanels>
                {memberTabs.map((memberRole, index) => (
                  <TabPanel key={memberRole} px={0} pt={{ base: 2.5, md: 3 }} pb={0}>
                    {activeTab === index && (
                      <Box>
                        <UserTable
                          key={`${memberRole}-${company._id}-${adminRefreshKey}`}
                          companyId={company._id}
                          companyName={company.company_name}
                          title={`${company.company_name} - ${memberRole === "admin" ? "Admins" : "Department Heads"}`}
                          filterRole={memberRole}
                          filterType="admin"
                          onAdd={() => openMemberCreate(memberRole)}
                          onEdit={(entry: any) =>
                            setDrawerState({
                              type: "admin-edit",
                              isOpen: true,
                              data: {
                                ...createMemberForm(company._id, memberRole),
                                id: entry._id,
                                code: entry.code || "",
                                profileId: entry.profileId || "",
                                name: entry.name || "",
                                email: entry.email || (String(entry.username || "").includes("@") ? entry.username : ""),
                                pic: entry.pic ? { ...entry.pic, file: null, isAdd: 0, isDeleted: 0, url: entry.pic.url || "" } : { file: null, isAdd: 0, isDeleted: 0, url: "" },
                                mobileNumber: normalizePhoneNumber(entry.mobileNumber),
                                originalMobileNumber: normalizePhoneNumber(entry.mobileNumber),
                                hadDesignation: Boolean(entry.designation?.trim()),
                                department: entry.department || "",
                                city: entry.city || "",
                                state: entry.state || "",
                                country: entry.country || "",
                                bio: entry.bio || "",
                                address: entry.address || "",
                                designation: entry.designation || "",
                                joiningDate: entry.joiningDate ? String(entry.joiningDate).slice(0, 10) : "",
                                dateOfBirth: entry.dateOfBirth ? String(entry.dateOfBirth).slice(0, 10) : "",
                                gender: typeof entry.gender === "number" ? entry.gender : "",
                                role: entry.role || memberRole,
                                companyId: company._id,
                              },
                            })
                          }
                          onDelete={(entry: any) =>
                            setDrawerState({ type: "delete", isOpen: true, data: entry })
                          }
                          showAddButton={false}
                        />
                      </Box>
                    )}
                  </TabPanel>
                ))}
                <TabPanel px={0} pt={{ base: 2.5, md: 3 }} pb={0}>
                  {isUsersTab && (
                    <UsersView scopedCompanyId={company._id} embedded />
                  )}
                </TabPanel>
              </TabPanels>
            </Tabs>
          </Box>

          {/* Company Details Section - Enhanced Grid */}
      <Card
  bg={cardBg}
  border="1px solid"
  borderColor={borderColor}
  borderRadius={{ base: "xl", md: "2xl" }}
  shadow="sm"
  overflow="hidden"
>
  <CardHeader
    px={{ base: 4, md: 5 }}
    pt={{ base: 4, md: 5 }}
    pb={{ base: 2.5, md: 3 }}
    borderBottom="1px solid"
    borderColor={borderColor}
  >
    <Heading size="sm" fontWeight="700" letterSpacing="-0.01em">
      Company Information
    </Heading>
  </CardHeader>

  <CardBody p={{ base: 3, sm: 4, md: 5 }}>
    <SimpleGrid
      columns={{ base: 1, sm: 2, lg: 3 }}
      spacing={{ base: 2.5, md: 4 }}
    >
      <InfoRow
        label="Primary Contact"
        value={company?.companyEmail || company?.mobileNo || "—"}
        icon={FiMail}
        isMono={Boolean(company?.companyEmail && !company?.mobileNo)}
      />
      <InfoRow
        label="Website"
        value={company?.webLink || "—"}
        icon={FiGlobe}
      />
      <InfoRow
        label="Tenant Slug"
        value={company?.tenantSlug || "—"}
        icon={FiShield}
        isMono
      />
      <InfoRow
        label="User Activity"
        value={`${company?.activeUserCount || 0} / ${company?.userCount || 0} active`}
        icon={FiUsers}
      />
      <InfoRow
        label="Tenant Access"
        value={company?.tenantUrl || company?.tenantSlug || "—"}
        icon={FiGlobe}
        gridColumn={{ base: "auto", sm: "span 2", lg: "span 2" }}
      />
      <InfoRow
        label="Address"
        value={addressText || "—"}
        icon={FiMapPin}
        gridColumn={{ base: "1 / -1", sm: "1 / -1", lg: "1 / -1" }}
      />
    </SimpleGrid>
  </CardBody>
</Card>

        </VStack>
      {/* Drawers and Modals - Unchanged to preserve logic */}
      <UserDrawer
        isOpen={
          drawerState.isOpen &&
          (drawerState.type === "admin-add" || drawerState.type === "admin-edit")
        }
        onClose={() => setDrawerState({ type: "admin-add", isOpen: false, data: null })}
        userForm={memberForm}
        setUserForm={(updater: any) =>
          setDrawerState((prev: any) => ({
            ...prev,
            data:
              typeof updater === "function"
                ? updater(prev.data || createMemberForm(company._id, defaultMemberRole))
                : updater,
          }))
        }
        roleOptions={memberRoleOptions}
        isSuperadmin={false}
        managedCompanies={[]}
        filteredCompanies={[company]}
        borderColor={borderColor}
        muted={mutedText}
        currentCompanyName={company.company_name}
        availableDepartments={company.departments || []}
        managerCompanyId={company._id}
        updateRole={updateRole}
        setManagerSelection={setManagerSelection}
        onSubmit={() =>
          drawerState.type === "admin-edit"
            ? handleEditSubmit(memberForm)
            : handleAddSubmit(memberForm)
        }
        loading={loading}
      />

      <ConfirmationModal
        isOpen={drawerState.type === "delete" && drawerState.isOpen}
        onClose={() => setDrawerState({ type: "admin-add", isOpen: false, data: null })}
        onConfirm={handleMemberDelete}
        title="Delete member?"
        description={`${drawerState?.data?.name || "This member"} will be removed from active management.`}
        // note="This is a soft delete for audit purposes. The member record remains in the database, but it will no longer appear in the UI."
        confirmText="Delete Member"
        isLoading={loading && drawerState.type === "delete"}
        tone="danger"
      />

      <ConfirmationModal
        isOpen={isDeleteCompanyOpen}
        onClose={() => setIsDeleteCompanyOpen(false)}
        onConfirm={handleCompanyDelete}
        title="Delete company?"
        description={`${company?.company_name || "This company"} will be removed from active management and hidden from the application.`}
        // note="This is a soft delete for audit purposes. The company record remains in the database, but it will no longer be shown or fetched in the UI."
        confirmText="Delete Company"
        isLoading={loading && isDeleteCompanyOpen}
        tone="danger"
      />

      <CommonDrawer
        isOpen={isEditCompanyOpen}
        onClose={() => setIsEditCompanyOpen(false)}
        title="Edit Company"
        subtitle="Update the company profile, tenant, and contact details."
        size="lg"
        isFullHeight
        bodyProps={{ p: { base: 4, md: 6 } }}
      >
        <CompanyForm
          initialValues={company}
          onSubmit={handleCompanyEditSubmit}
          onClose={() => setIsEditCompanyOpen(false)}
          isLoading={loading}
          submitLabel="Save Changes"
        />
      </CommonDrawer>

      <AlertDialog
  isOpen={isStatusDialogOpen}
  leastDestructiveRef={cancelStatusRef}
  onClose={closeStatusDialog}
  isCentered
  motionPreset="scale"
>
  <AlertDialogOverlay bg="blackAlpha.600" backdropFilter="blur(6px)" />

  <AlertDialogContent
    borderRadius="3xl"
    overflow="hidden"
    maxW="520px"
    boxShadow="2xl"
    borderWidth="1px"
    borderColor={borderColor}
  >
    <Box
      px={6}
      py={5}
      bg={company?.is_active ? "red.50" : "green.50"}
      borderBottomWidth="1px"
      borderColor={borderColor}
    >
      <HStack spacing={4} align="center">
        <Flex
          w="46px"
          h="46px"
          rounded="2xl"
          align="center"
          justify="center"
          bg={company?.is_active ? "red.100" : "green.100"}
          color={company?.is_active ? "red.600" : "green.600"}
        >
          {company?.is_active ? (
            <FiLock size={22} />
          ) : (
            <FiUnlock size={22} />
          )}
        </Flex>

        <Box>
          <AlertDialogHeader p={0} fontSize="xl" fontWeight="800">
            {company?.is_active ? "Deactivate Access" : "Activate Access"}
          </AlertDialogHeader>

          <Text fontSize="sm" color={mutedText} mt={1}>
            Choose what should be affected for{" "}
            <Text as="span" fontWeight="700" color="gray.700">
              {company?.company_name}
            </Text>
          </Text>
        </Box>
      </HStack>
    </Box>

    <AlertDialogBody px={6} py={5}>
      <RadioGroup
        value={statusActionScope}
        onChange={(value) => setStatusActionScope(value as CompanyStatusScope)}
      >
        <VStack align="stretch" spacing={3}>
          <Box
            as="label"
            cursor="pointer"
            borderWidth="1px"
            borderColor={
              statusActionScope === "company_admin"
                ? company?.is_active
                  ? "red.300"
                  : "green.300"
                : borderColor
            }
            borderRadius="2xl"
            p={4}
            bg={
              statusActionScope === "company_admin"
                ? company?.is_active
                  ? "red.50"
                  : "green.50"
                : "white"
            }
            boxShadow={
              statusActionScope === "company_admin"
                ? "0 10px 25px rgba(0,0,0,0.08)"
                : "sm"
            }
            transition="all 0.2s ease"
            _hover={{
              transform: "translateY(-2px)",
              boxShadow: "md",
              borderColor: company?.is_active ? "red.300" : "green.300",
            }}
          >
            <HStack spacing={4} align="center">
              <Flex
                w="42px"
                h="42px"
                rounded="xl"
                align="center"
                justify="center"
                bg="white"
                color={company?.is_active ? "red.500" : "green.500"}
                boxShadow="sm"
              >
                <FiShield size={20} />
              </Flex>

              <Box flex="1">
                <Text fontWeight="800" fontSize="md">
                  {companyStatusActionLabel} Admin Access
                </Text>
                <Text fontSize="sm" color={mutedText} mt={1}>
                  Only company admin activity will be updated.
                </Text>
              </Box>

              <Radio
                value="company_admin"
                colorScheme={company?.is_active ? "red" : "green"}
              />
            </HStack>
          </Box>

          <Box
            as="label"
            cursor="pointer"
            borderWidth="1px"
            borderColor={
              statusActionScope === "all_users"
                ? company?.is_active
                  ? "red.300"
                  : "green.300"
                : borderColor
            }
            borderRadius="2xl"
            p={4}
            bg={
              statusActionScope === "all_users"
                ? company?.is_active
                  ? "red.50"
                  : "green.50"
                : "white"
            }
            boxShadow={
              statusActionScope === "all_users"
                ? "0 10px 25px rgba(0,0,0,0.08)"
                : "sm"
            }
            transition="all 0.2s ease"
            _hover={{
              transform: "translateY(-2px)",
              boxShadow: "md",
              borderColor: company?.is_active ? "red.300" : "green.300",
            }}
          >
            <HStack spacing={4} align="center">
              <Flex
                w="42px"
                h="42px"
                rounded="xl"
                align="center"
                justify="center"
                bg="white"
                color={company?.is_active ? "red.500" : "green.500"}
                boxShadow="sm"
              >
                <FiUsers size={20} />
              </Flex>

              <Box flex="1">
                <Text fontWeight="800" fontSize="md">
                  {companyStatusActionLabel} Everyone
                </Text>
                <Text fontSize="sm" color={mutedText} mt={1}>
                  Apply this action to all users in this company.
                </Text>
              </Box>

              <Radio
                value="all_users"
                colorScheme={company?.is_active ? "red" : "green"}
              />
            </HStack>
          </Box>
        </VStack>
      </RadioGroup>

      <Box
        mt={5}
        px={4}
        py={3}
        borderRadius="2xl"
        bg={statusActionScope === "all_users" ? "orange.50" : "blue.50"}
        borderWidth="1px"
        borderColor={statusActionScope === "all_users" ? "orange.200" : "blue.200"}
      >
        <HStack spacing={3} align="start">
          <Box color={statusActionScope === "all_users" ? "orange.500" : "blue.500"} mt="2px">
            {statusActionScope === "all_users" ? (
              <FiAlertTriangle size={18} />
            ) : (
              <FiInfo size={18} />
            )}
          </Box>

          <Text fontSize="sm" color="gray.700" fontWeight="500">
            {statusActionScope === "all_users"
              ? "This will affect admins, managers, and learners."
              : "Only company admin access will be changed."}
          </Text>
        </HStack>
      </Box>
    </AlertDialogBody>

    <AlertDialogFooter
      px={6}
      py={4}
      bg="gray.50"
      borderTopWidth="1px"
      borderColor={borderColor}
    >
      <Button
        ref={cancelStatusRef}
        onClick={closeStatusDialog}
        variant="ghost"
        borderRadius="xl"
      >
        Cancel
      </Button>

      <Button
        colorScheme={company?.is_active ? "red" : "green"}
        ml={3}
        borderRadius="xl"
        leftIcon={company?.is_active ? <FiLock /> : <FiUnlock />}
        onClick={handleCompanyStatusToggle}
        isLoading={loading}
        px={6}
        boxShadow="md"
        _hover={{
          transform: "translateY(-1px)",
          boxShadow: "lg",
        }}
        transition="all 0.2s ease"
      >
        {company?.is_active ? "Deactivate" : "Activate"}
      </Button>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
    </Box>
  );
};
export default CompanyAdminWorkspace;
