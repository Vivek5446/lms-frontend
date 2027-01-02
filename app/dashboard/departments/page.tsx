"use client";

import PermissionGate from "@/app/component/common/PermissionGate";
import { PERMISSION_KEYS, hasPermission } from "@/app/config/utils/permissions";
import { departmentStore } from "@/app/store/departmentStore/departmentStore";
import stores from "@/app/store/stores";
import {
  Badge,
  Box,
  Flex,
  Heading,
  HStack,
  Icon,
  IconButton,
  Stack,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useEffect } from "react";
import { FiArrowLeft, FiGrid } from "react-icons/fi";
import { DashboardPageHeader } from "../components/common/lmsDashboardUI";
import DepartmentTable from "./DepartmentTable";

const DepartmentsPage = observer(() => {
  const { auth, companyStore } = stores;

  const role = String(auth.userType || auth.user?.role || "").toLowerCase();
  const isSuperadmin = role === "superadmin";
  const canViewDepartments = hasPermission(
    auth.user,
    PERMISSION_KEYS.VIEW_DEPARTMENTS
  );

  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const headingColor = useColorModeValue("gray.800", "gray.100");
  const secondaryTextColor = useColorModeValue("gray.500", "gray.400");
  const backBg = useColorModeValue("gray.50", "whiteAlpha.100");
  const backHoverBg = useColorModeValue("gray.100", "whiteAlpha.200");
  const backColor = useColorModeValue("gray.600", "gray.300");

  useEffect(() => {
    if (isSuperadmin) {
      companyStore.getManagedCompanies().catch(() => undefined);
      return;
    }

    companyStore.initializeCompanyContext();
  }, [companyStore, isSuperadmin]);

  const companyId = companyStore.getActiveCompanyId();
  const companies = companyStore.companies.data || [];

  const activeCompany =
    companies.find((company: any) => company._id === companyId) ||
    auth.user?.companyDetails ||
    null;

  const totalDepartments =
    departmentStore.activeCompanyId === (companyId || "")
      ? departmentStore.pagination?.total || 0
      : 0;

  return (
    <PermissionGate
      allowed={canViewDepartments}
      title="Departments module is disabled"
      description="This account does not currently have access to departments."
      fallbackHref="/dashboard/profile"
    >
      <Box bg="transparent" minW={0}>
        <Stack spacing={{ base: 3, md: 4 }}>
          <DashboardPageHeader
            icon={FiGrid}
            title="Departments"
            description={`Structure and management for ${activeCompany?.company_name || "selected company"}`}
            badges={
              <Badge
                colorScheme="brand"
                variant="subtle"
                borderRadius="full"
                px={3}
                py={1}
                fontSize="xs"
                fontWeight="600"
                textTransform="none"
              >
                <Flex align="center" gap={1.5}>
                  <Icon as={FiGrid} boxSize={3.5} />
                  <Text sx={{ fontVariantNumeric: "tabular-nums" }}>
                    {totalDepartments}{" "}
                    {totalDepartments === 1 ? "department" : "departments"}
                  </Text>
                </Flex>
              </Badge>
            }
            mb={0}
          />

          <DepartmentTable
            key={companyId || "no-company"}
            companyId={companyId || undefined}
            companyName={activeCompany?.company_name}
          />
        </Stack>
      </Box>
    </PermissionGate>
  );
});

export default DepartmentsPage;
