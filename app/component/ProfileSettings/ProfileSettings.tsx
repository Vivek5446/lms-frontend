"use client";

import React, { memo, useEffect, useState } from "react";
import {
  Avatar,
  Badge,
  Box,
  Button,
  CircularProgress,
  CircularProgressLabel,
  Divider,
  Flex,
  Grid,
  Heading,
  HStack,
  Icon,
  IconButton,
  SimpleGrid,
  Skeleton,
  Text,
  VStack,
  useBreakpointValue,
  useColorModeValue,
  useDisclosure,
} from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useRouter } from "next/navigation";
import {
  FaAward,
  FaBriefcase,
  FaEnvelope,
  FaLock,
  FaPalette,
  FaPhoneAlt,
  FaShieldAlt,
  FaSignOutAlt,
  FaUser,
} from "react-icons/fa";
import { FiArrowLeft, FiBookOpen, FiChevronRight, FiClock } from "react-icons/fi";
import stores from "../../store/stores";
import { authentication } from "../../config/utils/routes";
import { dashboardPalette } from "../../layouts/dashboardLayout/dashboardPalette";
import { DashboardPageShell } from "../../dashboard/components/common/lmsDashboardUI";
import HeaderThemeSwitch from "../../layouts/dashboardLayout/HeaderLayout/component/HeaderNavbar/HeaderThemeSwitch/HeaderThemeSwitch";
import ChangePasswordModal from "../../layouts/dashboardLayout/HeaderLayout/component/HeaderNavbar/HeaderProfile/component/ChangePasswordModal";

type SectionKey = "details" | "quizzes";

const SECTION_TITLES: Record<SectionKey, string> = {
  details: "Personal Details",
  quizzes: "Quiz History",
};

const formatTime = (seconds?: number) => {
  if (!seconds) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
};

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const Group = memo(
  ({
    title,
    children,
    divided = false,
  }: {
    title: string;
    children: React.ReactNode;
    divided?: boolean;
  }) => {
    const titleColor = useColorModeValue("gray.800", dashboardPalette.text);
    const bg = useColorModeValue("gray.50", dashboardPalette.surfaceAlt);
    const border = useColorModeValue("gray.200", dashboardPalette.border);

    return (
      <Box>
        <Text fontSize="sm" fontWeight="700" color={titleColor} mb={2} px={1}>
          {title}
        </Text>
        <Box bg={bg} borderWidth="1px" borderColor={border} rounded="2xl" overflow="hidden">
          {divided ? (
            <VStack divider={<Divider borderColor={border} />} spacing={0} align="stretch">
              {children}
            </VStack>
          ) : (
            <Box p={{ base: 3, md: 5 }}>{children}</Box>
          )}
        </Box>
      </Box>
    );
  }
);
Group.displayName = "Group";

const InfoRow = memo(
  ({
    icon,
    label,
    value,
    href,
  }: {
    icon: any;
    label: string;
    value?: string | null;
    href?: string;
  }) => {
    const iconBg = useColorModeValue("white", dashboardPalette.surface);
    const iconBorder = useColorModeValue("gray.200", dashboardPalette.border);
    const labelColor = useColorModeValue("gray.500", dashboardPalette.textMuted);
    const valueColor = useColorModeValue("gray.800", dashboardPalette.text);

    const content = (
      <Flex align="center" gap={3} px={4} py={3.5}>
        <Flex
          w="36px"
          h="36px"
          borderRadius="12px"
          bg={iconBg}
          border="1px solid"
          borderColor={iconBorder}
          align="center"
          justify="center"
          color="var(--color-primary, #5B21B6)"
          flexShrink={0}
        >
          <Icon as={icon} boxSize={4} />
        </Flex>
        <Box minW={0} flex={1}>
          <Text fontSize="11px" fontWeight="600" color={labelColor}>
            {label}
          </Text>
          <Text fontSize="sm" fontWeight="700" color={valueColor} noOfLines={1}>
            {value || "Not provided"}
          </Text>
        </Box>
      </Flex>
    );

    if (href && value) {
      return (
        <Box as="a" href={href} _hover={{ bg: "blackAlpha.50" }} transition="background 0.15s">
          {content}
        </Box>
      );
    }

    return content;
  }
);
InfoRow.displayName = "InfoRow";

const QuizAttemptCard = ({ attempt }: { attempt: any }) => {
  const cardBg = useColorModeValue("white", dashboardPalette.surfaceAlt);
  const borderColor = useColorModeValue("gray.200", dashboardPalette.border);
  const textMuted = useColorModeValue("gray.500", dashboardPalette.textMuted);
  const statBg = useColorModeValue("gray.50", dashboardPalette.surface);
  const trackColor = useColorModeValue("gray.100", "whiteAlpha.100");
  const pct = Math.round(attempt.percentage || 0);
  const passed = attempt.isPassed;
  const accentColor = passed ? "green.400" : "red.400";

  return (
    <Box
      bg={cardBg}
      border="1px solid"
      borderColor={borderColor}
      borderRadius="16px"
      p={5}
      boxShadow="sm"
      _hover={{ boxShadow: "md", transform: "translateY(-1px)" }}
      transition="all 0.2s"
      position="relative"
      overflow="hidden"
    >
      <Box
        position="absolute"
        top={0}
        left={0}
        width="4px"
        height="100%"
        bg={accentColor}
        borderRadius="full"
      />
      <Flex align="flex-start" justify="space-between" gap={4} pl={2}>
        <Box flex={1}>
          <Flex align="center" gap={2} mb={1} flexWrap="wrap">
            <Text fontWeight="700" fontSize="md" noOfLines={1}>
              {attempt.quiz?.title || "Untitled Quiz"}
            </Text>
            <Badge
              colorScheme={passed ? "green" : "red"}
              borderRadius="full"
              px={2}
              fontSize="xs"
            >
              {passed ? "PASSED" : "FAILED"}
            </Badge>
          </Flex>
          {attempt.quiz?.company?.company_name && (
            <Flex align="center" gap={1.5} mb={3}>
              <Avatar
                size="2xs"
                src={attempt.quiz.company.logo?.url}
                name={attempt.quiz.company.company_name}
              />
              <Text fontSize="xs" color={textMuted} fontWeight="500">
                {attempt.quiz.company.company_name}
              </Text>
            </Flex>
          )}
          <SimpleGrid columns={3} spacing={2} mt={1}>
            <Box bg={statBg} borderRadius="md" p={2} textAlign="center">
              <Text fontSize="xs" color={textMuted} mb={0.5}>
                Score
              </Text>
              <Text fontWeight="700" fontSize="sm">
                {attempt.score ?? 0}/{attempt.maxScore ?? 0}
              </Text>
            </Box>
            <Box bg={statBg} borderRadius="md" p={2} textAlign="center">
              <Flex align="center" justify="center" gap={1}>
                <Icon as={FiClock} color={textMuted} boxSize={3} />
                <Text fontSize="xs" color={textMuted}>
                  Time
                </Text>
              </Flex>
              <Text fontWeight="600" fontSize="sm">
                {formatTime(attempt.timeTakenSeconds)}
              </Text>
            </Box>
            <Box bg={statBg} borderRadius="md" p={2} textAlign="center">
              <Text fontSize="xs" color={textMuted} mb={0.5}>
                Attempt
              </Text>
              <Text fontWeight="600" fontSize="sm">
                #{attempt.attemptNumber ?? 1}
              </Text>
            </Box>
          </SimpleGrid>
          <Text fontSize="xs" color={textMuted} mt={3}>
            {formatDate(attempt.startTime)}
          </Text>
        </Box>
        <CircularProgress
          value={pct}
          size="72px"
          color={passed ? "green.400" : "red.400"}
          trackColor={trackColor}
          thickness="8px"
          flexShrink={0}
        >
          <CircularProgressLabel fontSize="sm" fontWeight="700">
            {pct}%
          </CircularProgressLabel>
        </CircularProgress>
      </Flex>
    </Box>
  );
};

const MenuRow = ({
  icon,
  label,
  subtitle,
  tileBg,
  tileColor,
  isActive,
  onClick,
  rightSlot,
}: {
  icon: any;
  label: string;
  subtitle?: string;
  tileBg: string;
  tileColor: string;
  isActive?: boolean;
  onClick: () => void;
  rightSlot?: React.ReactNode;
}) => {
  const hoverBg = useColorModeValue("gray.50", "whiteAlpha.50");
  const activeBg = useColorModeValue("purple.50", "whiteAlpha.100");
  const textColor = useColorModeValue("gray.900", dashboardPalette.text);
  const mutedText = useColorModeValue("gray.500", dashboardPalette.textMuted);

  return (
    <Flex
      as="button"
      type="button"
      w="full"
      align="center"
      justify="space-between"
      gap={3}
      px={3}
      py={2.5}
      borderRadius="14px"
      bg={isActive ? activeBg : "transparent"}
      _hover={{ bg: isActive ? activeBg : hoverBg }}
      transition="all 0.15s ease"
      onClick={onClick}
      textAlign="left"
    >
      <HStack spacing={3} minW={0} flex={1}>
        <Flex
          w="36px"
          h="36px"
          borderRadius="12px"
          bg={tileBg}
          color={tileColor}
          align="center"
          justify="center"
          flexShrink={0}
        >
          <Icon as={icon} boxSize={4} />
        </Flex>
        <Box minW={0}>
          <Text fontSize="sm" fontWeight={isActive ? "700" : "600"} color={textColor} noOfLines={1}>
            {label}
          </Text>
          {subtitle && (
            <Text fontSize="11px" color={mutedText} noOfLines={1}>
              {subtitle}
            </Text>
          )}
        </Box>
      </HStack>
      {rightSlot || <Icon as={FiChevronRight} color={mutedText} boxSize={4} flexShrink={0} />}
    </Flex>
  );
};

const ProfileSettings = observer(() => {
  const router = useRouter();
  const {
    auth: { user, doLogout },
    themeStore: { setOpenThemeDrawer },
    quizStore,
  } = stores;

  const isDesktop = useBreakpointValue({ base: false, lg: true }) ?? false;
  const [activeTab, setActiveTab] = useState<SectionKey>("details");
  const [mobileSelectedTab, setMobileSelectedTab] = useState<SectionKey | null>(null);
  const { isOpen: isPasswordOpen, onOpen: onOpenPassword, onClose: onClosePassword } = useDisclosure();

  const cardBg = useColorModeValue("white", dashboardPalette.shell);
  const borderColor = useColorModeValue("gray.200", dashboardPalette.border);
  const textColor = useColorModeValue("gray.900", dashboardPalette.text);
  const mutedText = useColorModeValue("gray.500", dashboardPalette.textMuted);

  const iconTilePurpleBg = useColorModeValue("purple.50", "rgba(167, 139, 250, 0.16)");
  const iconColorPurple = useColorModeValue("purple.600", "purple.300");
  const iconTileBlueBg = useColorModeValue("blue.50", "rgba(96, 165, 250, 0.16)");
  const iconColorBlue = useColorModeValue("blue.600", "blue.300");
  const iconTileTealBg = useColorModeValue("teal.50", "rgba(45, 212, 191, 0.16)");
  const iconColorTeal = useColorModeValue("teal.600", "teal.300");
  const iconTileOrangeBg = useColorModeValue("orange.50", "rgba(251, 146, 60, 0.16)");
  const iconColorOrange = useColorModeValue("orange.500", "orange.300");
  const iconTileRedBg = useColorModeValue("red.50", "rgba(248, 113, 113, 0.16)");
  const iconColorRed = useColorModeValue("red.500", "red.300");

  const cardShadow = useColorModeValue(
    "0 1px 3px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.04)",
    "0 20px 48px rgba(0, 0, 0, 0.26)"
  );

  useEffect(() => {
    quizStore.fetchMyAttempts();
  }, [quizStore]);

  const roleLabel = String(user?.userType || user?.role || "Member");
  const companyName = user?.companyDetails?.company_name;

  const detailsContent = (
    <VStack spacing={4} align="stretch">
      <Flex
        justify="space-between"
        align="center"
        gap={3}
        pb={3}
        borderBottom="1px solid"
        borderColor={borderColor}
      >
        <Box minW={0}>
          <Heading as="h2" fontSize={{ base: "md", md: "lg" }} fontWeight="700" color={textColor}>
            Profile details
          </Heading>
          <Text fontSize="xs" color={mutedText} mt={0.5}>
            Your personal and contact information.
          </Text>
        </Box>
      </Flex>

      <VStack spacing={5} align="stretch">
        <Group title="Personal" divided>
          <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }}>
            <InfoRow icon={FaUser} label="Full name" value={user?.name} />
            <InfoRow icon={FaShieldAlt} label="Role" value={roleLabel} />
          </Grid>
          {companyName && (
            <InfoRow icon={FaBriefcase} label="Organization" value={companyName} />
          )}
        </Group>

        <Group title="Contact" divided>
          <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }}>
            <InfoRow
              icon={FaEnvelope}
              label="Email"
              value={user?.email}
              href={user?.email ? `mailto:${user.email}` : undefined}
            />
            <InfoRow
              icon={FaPhoneAlt}
              label="Phone"
              value={user?.phone}
              href={user?.phone ? `tel:${user.phone}` : undefined}
            />
          </Grid>
        </Group>
      </VStack>
    </VStack>
  );

  const quizzesContent = (
    <VStack spacing={4} align="stretch">
      <Flex
        justify="space-between"
        align="center"
        gap={3}
        pb={3}
        borderBottom="1px solid"
        borderColor={borderColor}
      >
        <Box minW={0}>
          <Heading as="h2" fontSize={{ base: "md", md: "lg" }} fontWeight="700" color={textColor}>
            Quiz history
          </Heading>
          <Text fontSize="xs" color={mutedText} mt={0.5}>
            All quizzes you have attempted.
          </Text>
        </Box>
      </Flex>

      {quizStore.loading ? (
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} height="160px" borderRadius="16px" />
          ))}
        </SimpleGrid>
      ) : quizStore.myAttempts.length === 0 ? (
        <Flex direction="column" align="center" py={10} gap={3} color={mutedText}>
          <Icon as={FiBookOpen} boxSize={10} />
          <Text fontSize="md" fontWeight="600">
            No quiz attempts yet
          </Text>
          <Text fontSize="sm">Complete a quiz to see your results here.</Text>
        </Flex>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
          {quizStore.myAttempts.map((attempt) => (
            <QuizAttemptCard key={attempt._id} attempt={attempt} />
          ))}
        </SimpleGrid>
      )}
    </VStack>
  );

  const profileSummaryCard = (
    <Flex align="center" gap={3.5} p={4} borderBottom="1px solid" borderColor={borderColor}>
      <Avatar
        src={user?.pic?.url || undefined}
        name={user?.name}
        size="md"
        borderRadius="16px"
        border="2px solid"
        borderColor={dashboardPalette.borderAccent}
      />
      <Box minW={0} flex={1}>
        <Text fontWeight="800" fontSize="md" color={textColor} noOfLines={1}>
          {user?.name || "User"}
        </Text>
        <Text fontSize="xs" color={mutedText} noOfLines={1}>
          {user?.email || companyName || "Member"}
        </Text>
        <Badge
          mt={1}
          colorScheme="brand"
          borderRadius="full"
          px={2}
          py={0.5}
          fontSize="9px"
          textTransform="uppercase"
        >
          {roleLabel}
        </Badge>
      </Box>
    </Flex>
  );

  const menuList = (
    <VStack spacing={1} p={2.5} align="stretch">
      <MenuRow
        icon={FaUser}
        label="Personal Details"
        subtitle="Name, role, email & phone"
        tileBg={iconTilePurpleBg}
        tileColor={iconColorPurple}
        isActive={isDesktop && activeTab === "details"}
        onClick={() => {
          setActiveTab("details");
          if (!isDesktop) setMobileSelectedTab("details");
        }}
      />
      <MenuRow
        icon={FaAward}
        label="Quiz History"
        subtitle="View scores & attempt status"
        tileBg={iconTileBlueBg}
        tileColor={iconColorBlue}
        isActive={isDesktop && activeTab === "quizzes"}
        onClick={() => {
          setActiveTab("quizzes");
          if (!isDesktop) setMobileSelectedTab("quizzes");
        }}
      />
      <MenuRow
        icon={FaPalette}
        label="Appearance & Theme"
        subtitle="Brand colors & display mode"
        tileBg={iconTileTealBg}
        tileColor={iconColorTeal}
        onClick={() => setOpenThemeDrawer()}
      />
      <MenuRow
        icon={FaLock}
        label="Change Password"
        subtitle="Update account security"
        tileBg={iconTileOrangeBg}
        tileColor={iconColorOrange}
        onClick={onOpenPassword}
      />

      <Divider borderColor={borderColor} my={1.5} />

      <Flex align="center" justify="space-between" px={3} py={1.5}>
        <Text fontSize="xs" fontWeight="700" color={mutedText} textTransform="uppercase" letterSpacing="wider">
          Theme Mode
        </Text>
        <HeaderThemeSwitch />
      </Flex>

      <Divider borderColor={borderColor} my={1.5} />

      <MenuRow
        icon={FaSignOutAlt}
        label="Logout"
        tileBg={iconTileRedBg}
        tileColor={iconColorRed}
        onClick={() => {
          doLogout();
          router.push(authentication.login);
        }}
        rightSlot={<Box />}
      />
    </VStack>
  );

  return (
    <DashboardPageShell>
      {isDesktop ? (
        <Grid templateColumns="300px minmax(0, 1fr)" gap={6} alignItems="start">
          {/* Left Account Sidebar */}
          <Box
            bg={cardBg}
            border="1px solid"
            borderColor={borderColor}
            borderRadius="24px"
            boxShadow={cardShadow}
            overflow="hidden"
          >
            {profileSummaryCard}
            {menuList}
          </Box>

          {/* Right Content Panel */}
          <Box
            bg={cardBg}
            border="1px solid"
            borderColor={borderColor}
            borderRadius="24px"
            boxShadow={cardShadow}
            p={6}
            minW={0}
          >
            {activeTab === "details" ? detailsContent : quizzesContent}
          </Box>
        </Grid>
      ) : mobileSelectedTab ? (
        <Box
          bg={cardBg}
          border="1px solid"
          borderColor={borderColor}
          borderRadius="20px"
          boxShadow={cardShadow}
          p={4}
        >
          <HStack spacing={2.5} mb={4} pb={3} borderBottom="1px solid" borderColor={borderColor}>
            <IconButton
              aria-label="Back to account menu"
              icon={<FiArrowLeft size={16} />}
              size="sm"
              variant="ghost"
              borderRadius="full"
              onClick={() => setMobileSelectedTab(null)}
            />
            <Text fontSize="md" fontWeight="800" color={textColor}>
              {SECTION_TITLES[mobileSelectedTab]}
            </Text>
          </HStack>
          {mobileSelectedTab === "details" ? detailsContent : quizzesContent}
        </Box>
      ) : (
        <Box
          bg={cardBg}
          border="1px solid"
          borderColor={borderColor}
          borderRadius="20px"
          boxShadow={cardShadow}
          overflow="hidden"
        >
          {profileSummaryCard}
          {menuList}
        </Box>
      )}

      {user && <ChangePasswordModal isOpen={isPasswordOpen} onClose={onClosePassword} />}
    </DashboardPageShell>
  );
});

export default ProfileSettings;
