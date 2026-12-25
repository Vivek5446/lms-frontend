"use client";

import PermissionGate from "@/app/component/common/PermissionGate";
import { PERMISSION_KEYS, hasPermission } from "@/app/config/utils/permissions";
import { isLearnerRole } from "@/app/config/utils/roleAccess";
import stores from "@/app/store/stores";
import {
  Box,
  Center,
  Flex,
  Spinner,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import BatchesWorkspace from "./components/BatchesWorkspace";

const DashboardBatchesPage = observer(() => {
  const router = useRouter();

  const role = String(
    stores.auth.userType || stores.auth.user?.role || ""
  ).toLowerCase();

  const isLearner = isLearnerRole(role);

  const canViewBatches = hasPermission(
    stores.auth.user,
    PERMISSION_KEYS.VIEW_BATCHES
  );

  const loadingCardBg = useColorModeValue("white", "gray.800");
  const loadingBorderColor = useColorModeValue("gray.200", "gray.700");
  const loadingTextColor = useColorModeValue("gray.600", "gray.300");

  useEffect(() => {
    if (isLearner) {
      router.replace("/batches");
    }
  }, [isLearner, router]);

  if (isLearner) {
    return (
      <Center minH="60vh" bg="transparent">
        <Flex
          align="center"
          gap={3}
          px={5}
          py={3.5}
          rounded="2xl"
          bg={loadingCardBg}
          borderWidth="1px"
          borderColor={loadingBorderColor}
          boxShadow="xs"
        >
          <Spinner size="sm" color="brand.500" />
          <Text fontSize="sm" fontWeight="500" color={loadingTextColor}>
            Opening your batches...
          </Text>
        </Flex>
      </Center>
    );
  }

  return (
    <PermissionGate
      allowed={canViewBatches}
      title="Batches module is disabled"
      description="This account does not currently have access to the batch workspace."
      fallbackHref="/dashboard/profile"
    >
      <Box minH="100vh" bg="transparent" w="100%" overflowX="hidden">
        <BatchesWorkspace />
      </Box>
    </PermissionGate>
  );
});

export default DashboardBatchesPage;
