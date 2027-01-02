"use client";

import {
  Box,
  ButtonProps,
  Container,
  Flex,
  HStack,
  Heading,
  Icon,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { keyframes } from "@emotion/react";
import React from "react";
import { dashboardPalette } from "../../../layouts/dashboardLayout/dashboardPalette";

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`;

export const dashboardSpin = keyframes`
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
`;

export const dashboardFadeUp = (delay = 0) =>
  `${fadeUp} 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms both`;

export const dashboardGhostButtonProps: ButtonProps = {
  borderRadius: "14px",
  border: "1px solid",
  borderColor: "var(--dashboard-border-strong)",
  bg: "var(--dashboard-surface-alt)",
  color: "var(--dashboard-text-muted)",
  fontWeight: "600",
  transition: "all 0.2s ease",
  _hover: { bg: "var(--dashboard-surface-soft)", color: "var(--dashboard-text)" },
  _active: { transform: "scale(0.98)" },
};

export const DashboardPageShell = ({
  children,
  maxW = "100%",
}: {
  children: React.ReactNode;
  maxW?: any;
}) => {
  const themeVars = {
    "--dashboard-border": useColorModeValue("var(--chakra-colors-gray-200)", dashboardPalette.border),
    "--dashboard-border-strong": useColorModeValue("var(--chakra-colors-gray-300)", dashboardPalette.borderStrong),
    "--dashboard-surface": useColorModeValue("var(--chakra-colors-white)", dashboardPalette.surface),
    "--dashboard-surface-alt": useColorModeValue("var(--chakra-colors-gray-50)", dashboardPalette.surfaceAlt),
    "--dashboard-surface-soft": useColorModeValue("var(--chakra-colors-gray-100)", dashboardPalette.surfaceSoft),
    "--dashboard-text-muted": useColorModeValue("var(--chakra-colors-gray-500)", dashboardPalette.textMuted),
    "--dashboard-text": useColorModeValue("var(--chakra-colors-gray-800)", dashboardPalette.text),
  };

  return (
    <Box minH="100%" bg="transparent" style={themeVars as any}>
      <Container
        maxW={maxW}
        px={0}
        py={0}
        sx={{
          "@media (prefers-reduced-motion: reduce)": {
            "*": { animation: "none !important", transition: "none !important" },
          },
        }}
      >
        {children}
      </Container>
    </Box>
  );
};

export const DashboardPageHeader = ({
  icon,
  title,
  description,
  badges,
  actions,
  mobileActions,
  mb = { base: 3, md: 4 },
}: {
  icon?: any;
  title: React.ReactNode;
  description?: React.ReactNode;
  badges?: React.ReactNode;
  actions?: React.ReactNode;
  mobileActions?: React.ReactNode;
  mb?: any;
}) => {
  const iconBg = useColorModeValue("rgba(59, 130, 246, 0.10)", "rgba(96, 165, 250, 0.16)");
  const iconColor = useColorModeValue("#2563EB", "#60A5FA");
  const iconBorder = useColorModeValue("rgba(59, 130, 246, 0.18)", "rgba(96, 165, 250, 0.24)");
  const titleColor = useColorModeValue("#0F172A", "#F8FAFC");
  const subtitleColor = useColorModeValue("#64748B", "#94A3B8");
  const dividerColor = useColorModeValue("rgba(15, 23, 42, 0.08)", "rgba(148, 163, 184, 0.14)");

  return (
    <Box
      pb={{ base: 2.5, md: 3 }}
      mb={mb}
      borderBottom="1px solid"
      borderColor={dividerColor}
      animation={dashboardFadeUp(0)}
    >
      <Flex justify="space-between" align="center" gap={{ base: 2, md: 4 }}>
        <HStack spacing={{ base: 0, md: 3.5 }} align="center" minW={0} flex={1}>
          {icon ? (
            <Flex
              display={{ base: "none", md: "flex" }}
              w="42px"
              h="42px"
              borderRadius="12px"
              align="center"
              justify="center"
              bg={iconBg}
              border="1px solid"
              borderColor={iconBorder}
              flexShrink={0}
            >
              <Icon as={icon} boxSize="20px" color={iconColor} />
            </Flex>
          ) : null}
          <Box minW={0} flex={1}>
            <Heading
              as="h1"
              fontSize={{ base: "19px", md: "22px" }}
              fontWeight="800"
              letterSpacing="-0.02em"
              lineHeight="1.2"
              color={titleColor}
              noOfLines={1}
            >
              {title}
            </Heading>
            {description ? (
              <Text
                display={{ base: "none", md: "block" }}
                fontSize="13px"
                fontWeight="500"
                color={subtitleColor}
                mt={0.5}
                lineHeight="1.35"
                noOfLines={1}
              >
                {description}
              </Text>
            ) : null}
          </Box>
        </HStack>

        {mobileActions ? (
          <HStack display={{ base: "flex", md: "none" }} spacing={1.5} flexShrink={0}>
            {mobileActions}
          </HStack>
        ) : null}

        {(badges || actions) && (
          <Flex display={{ base: "none", md: "flex" }} align="center" gap={2} flexWrap="wrap" justify="flex-end" flexShrink={0}>
            {badges}
            {actions}
          </Flex>
        )}
      </Flex>
    </Box>
  );
};

export const DashboardSectionHeader = ({
  title,
  subtitle,
  right,
  mb = 4,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  right?: React.ReactNode;
  mb?: any;
}) => {
  const titleColor = useColorModeValue("#0F172A", "#F8FAFC");
  const subtitleColor = useColorModeValue("#64748B", "#94A3B8");

  return (
    <Flex
      justify="space-between"
      align={{ base: "flex-start", sm: "center" }}
      direction={{ base: "column", sm: "row" }}
      gap={{ base: 2, sm: 3 }}
      mb={mb}
    >
      <Box minW={0} flex={1}>
        <Text fontSize={{ base: "15px", md: "17px" }} fontWeight="800" letterSpacing="-0.015em" color={titleColor} lineHeight="1.3">
          {title}
        </Text>
        {subtitle ? (
          <Text fontSize={{ base: "12px", md: "12.5px" }} fontWeight="500" color={subtitleColor} mt={0.5}>
            {subtitle}
          </Text>
        ) : null}
      </Box>
      {right ? <Box alignSelf={{ base: "stretch", sm: "auto" }}>{right}</Box> : null}
    </Flex>
  );
};

export const DashboardPanel = ({
  children,
  p = { base: 4, md: 6 },
  ...props
}: {
  children: React.ReactNode;
  p?: any;
  [key: string]: any;
}) => {
  const bg = useColorModeValue("white", dashboardPalette.shell);
  const borderColor = useColorModeValue("gray.200", dashboardPalette.border);

  return (
    <Box
      bg={bg}
      borderRadius={{ base: "20px", md: "24px" }}
      border="1px solid"
      borderColor={borderColor}
      boxShadow={useColorModeValue(
        "0 1px 3px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.04)",
        "0 20px 48px rgba(0, 0, 0, 0.26)"
      )}
      p={p}
      {...props}
    >
      {children}
    </Box>
  );
};
