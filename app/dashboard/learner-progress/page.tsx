"use client";

import PermissionGate from "@/app/component/common/PermissionGate";
import { PERMISSION_KEYS, hasPermission } from "@/app/config/utils/permissions";
import { DashboardPageHeader } from "@/app/dashboard/components/common/lmsDashboardUI";
import LearnerResultsWorkspace from "@/app/dashboard/components/LMS/components/learner-results/LearnerResultsWorkspace";
import stores from "@/app/store/stores";
import {
  Badge,
  Box,
  Center,
  Flex,
  Heading,
  Icon,
  Spinner,
  Stack,
  HStack,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ClipboardCheck, ShieldCheck } from "lucide-react";
import { FiArrowLeft } from "react-icons/fi";

const LearnerProgressPage = observer(() => {
  const router = useRouter();
  const { auth } = stores;
  const role = String(auth.userType || auth.user?.role || "").toLowerCase();
  const isAllowedRole = ["superadmin", "admin", "departmenthead"].includes(role);
  const canView = hasPermission(
    auth.user,
    PERMISSION_KEYS.VIEW_LEARNER_PROGRESS_RESULTS
  );
  const isLoading = auth.isLoading || !auth.sessionReady;

  useEffect(() => {
    if (!isLoading && !isAllowedRole) {
      router.replace("/");
    }
  }, [isAllowedRole, isLoading, router]);

  if (isLoading) {
    return (
      <Center minH="70vh">
        <Stack align="center">
          <Spinner color="purple.500" />
          <Text fontSize="sm" color="gray.500">
            Loading learner progress...
          </Text>
        </Stack>
      </Center>
    );
  }

  return (
    <PermissionGate
      allowed={isAllowedRole && canView}
      title="Learner progress access is disabled"
      description="This account does not currently have permission to view learner progress and results."
      fallbackHref="/dashboard"
    >
      <Box bg="transparent">
        <Stack spacing={{ base: 3, md: 4 }}>
          <DashboardPageHeader
            icon={ClipboardCheck}
            title="Learner Progress"
            description="Review course completion and assessment results"
            badges={
              <Badge
                bg={useColorModeValue("blue.50", "rgba(98,105,255,0.15)")}
                color="#6269FF"
                borderRadius="full"
                px={3}
                py={1.5}
                fontSize="xs"
                fontWeight="700"
              >
                <Flex align="center" gap={1.5}>
                  <Icon as={ShieldCheck} boxSize={3.5} />
                  {role === "superadmin" ? "Platform Scope" : role === "admin" ? "Company Scope" : "Department Scope"}
                </Flex>
              </Badge>
            }
            mb={0}
          />

          <LearnerResultsWorkspace
            role={role as "superadmin" | "admin" | "departmenthead"}
            showHeader={false}
          />
        </Stack>
      </Box>
    </PermissionGate>
  );
});

export default LearnerProgressPage;
