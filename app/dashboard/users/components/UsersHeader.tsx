"use client";

import {
  Button,
  HStack,
  Icon,
  IconButton,
  Tooltip,
  useColorModeValue,
} from "@chakra-ui/react";
import { FiPlus, FiUpload, FiUsers } from "react-icons/fi";
import { DashboardPageHeader } from "../../components/common/lmsDashboardUI";

type Props = {
  onOpenBulk: () => void;
  onOpenCreate: () => void;
  borderColor: string;
  muted: string;
  canOpenBulk?: boolean;
  canOpenCreate?: boolean;
  totalUsers?: number;
  activeUsers?: number;
};

const UsersHeader = ({
  onOpenBulk,
  onOpenCreate,
  borderColor,
  canOpenBulk = true,
  canOpenCreate = true,
}: Props) => {
  const outlineBg = useColorModeValue("white", "whiteAlpha.50");
  const outlineHoverBg = useColorModeValue("gray.50", "whiteAlpha.100");
  const outlineColor = useColorModeValue("gray.700", "gray.100");

  const desktopActions = (canOpenBulk || canOpenCreate) ? (
    <HStack spacing={2}>
      {canOpenBulk && (
        <Button
          leftIcon={<Icon as={FiUpload} boxSize={3.5} />}
          variant="outline"
          onClick={onOpenBulk}
          size="sm"
          h="38px"
          px={4}
          borderRadius="12px"
          borderColor={borderColor}
          bg={outlineBg}
          color={outlineColor}
          fontWeight="600"
          fontSize="xs"
          _hover={{ bg: outlineHoverBg }}
        >
          Excel Upload
        </Button>
      )}
      {canOpenCreate && (
        <Button
          leftIcon={<Icon as={FiPlus} boxSize={4} />}
          colorScheme="brand"
          onClick={onOpenCreate}
          size="sm"
          h="38px"
          px={4}
          borderRadius="12px"
          fontWeight="600"
          fontSize="xs"
          boxShadow="xs"
        >
          Add User
        </Button>
      )}
    </HStack>
  ) : undefined;

  const mobileActions = (canOpenBulk || canOpenCreate) ? (
    <HStack spacing={1.5}>
      {canOpenBulk && (
        <Tooltip label="Excel Upload" hasArrow>
          <IconButton
            aria-label="Excel Upload"
            icon={<Icon as={FiUpload} boxSize={4} />}
            onClick={onOpenBulk}
            size="sm"
            w="34px"
            h="34px"
            borderRadius="full"
            variant="outline"
            borderColor={borderColor}
            bg={outlineBg}
            color={outlineColor}
            _hover={{ bg: outlineHoverBg }}
          />
        </Tooltip>
      )}
      {canOpenCreate && (
        <Tooltip label="Add User" hasArrow>
          <IconButton
            aria-label="Add User"
            icon={<Icon as={FiPlus} boxSize={4} />}
            onClick={onOpenCreate}
            size="sm"
            w="34px"
            h="34px"
            borderRadius="full"
            colorScheme="brand"
            boxShadow="xs"
          />
        </Tooltip>
      )}
    </HStack>
  ) : undefined;

  return (
    <DashboardPageHeader
      icon={FiUsers}
      title="Users"
      description="Manage team members, roles, and onboarding"
      actions={desktopActions}
      mobileActions={mobileActions}
      mb={0}
    />
  );
};

export default UsersHeader;
