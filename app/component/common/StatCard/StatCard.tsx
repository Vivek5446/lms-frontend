"use client";

import {
  Box,
  Flex,
  Icon,
  Stat,
  StatLabel,
  StatNumber,
  Text,
  useColorModeValue,
  usePrefersReducedMotion,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { IconType } from "react-icons";

export type StatCardProps = {
  label: string;
  value: string | number;
  helper?: string;
  icon: IconType | React.ElementType;
  colorScheme?: string;
  href?: string;
  animationDelay?: number;
};

const MotionBox = motion(Box);

export default function StatCard({
  label,
  value,
  helper,
  icon,
  colorScheme = "blue",
  href,
  animationDelay = 0,
}: StatCardProps) {
  const router = useRouter();
  const prefersReducedMotion = usePrefersReducedMotion();

  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("blackAlpha.100", "whiteAlpha.100");
  const hoverBorderColor = useColorModeValue(
    `${colorScheme}.200`,
    "whiteAlpha.300"
  );
  const labelColor = useColorModeValue("gray.600", "gray.400");
  const valueColor = useColorModeValue("gray.900", "white");
  const helperColor = useColorModeValue("gray.500", "gray.400");
  const iconBg = useColorModeValue(`${colorScheme}.50`, "whiteAlpha.100");
  const iconColor = useColorModeValue(
    `${colorScheme}.600`,
    `${colorScheme}.200`
  );
  const dotColor = useColorModeValue(
    `${colorScheme}.400`,
    `${colorScheme}.300`
  );
  const shadow = useColorModeValue(
    "0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.08)",
    "0 1px 2px rgba(0, 0, 0, 0.24)"
  );
  const hoverShadow = useColorModeValue(
    "0 12px 28px rgba(15, 23, 42, 0.08)",
    "0 12px 28px rgba(0, 0, 0, 0.32)"
  );

  return (
    <MotionBox
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={
        prefersReducedMotion
          ? undefined
          : { y: -2, transition: { duration: 0.18, delay: 0 } }
      }
      transition={{
        duration: 0.32,
        delay: prefersReducedMotion ? 0 : animationDelay,
      }}
      data-group
      minW={0}
      h="100%"
      bg={cardBg}
      borderWidth="1px"
      borderColor={borderColor}
      borderRadius={{ base: "xl", md: "2xl" }}
      p={{ base: 2.5, md: 4 }}
      boxShadow={shadow}
      cursor={href ? "pointer" : "default"}
      role={href ? "link" : undefined}
      tabIndex={href ? 0 : undefined}
      aria-label={href ? `${label}: ${value}. Open details` : undefined}
      onClick={href ? () => router.push(href) : undefined}
      onKeyDown={
        href
          ? (event: React.KeyboardEvent) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                router.push(href);
              }
            }
          : undefined
      }
      sx={{ transitionProperty: "border-color, box-shadow" }}
      transitionDuration="0.2s"
      _hover={{ borderColor: hoverBorderColor, boxShadow: hoverShadow }}
      _focusVisible={{ outline: "none", boxShadow: "outline" }}
    >
      <Stat minW={0}>
        <Flex align="center" justify="space-between" gap={2}>
          <StatLabel
            minW={0}
            color={labelColor}
            fontSize={{ base: "xs", md: "sm" }}
            fontWeight="500"
            noOfLines={1}
          >
            {label}
          </StatLabel>

          <Flex
            align="center"
            justify="center"
            boxSize={{ base: "30px", md: "40px" }}
            flexShrink={0}
            borderRadius={{ base: "lg", md: "xl" }}
            bg={iconBg}
            color={iconColor}
            transition="transform 0.2s ease"
            _groupHover={{ transform: "scale(1.06)" }}
          >
            <Icon as={icon} boxSize={{ base: 3.5, md: 4 }} />
          </Flex>
        </Flex>

        <StatNumber
          mt={{ base: 0, md: 1 }}
          color={valueColor}
          fontSize={{ base: "xl", md: "3xl" }}
          fontWeight="600"
          letterSpacing="-0.02em"
          lineHeight="1.15"
          sx={{ fontVariantNumeric: "tabular-nums" }}
        >
          {typeof value === "number" ? value.toLocaleString() : value}
        </StatNumber>

        {helper && (
          <Flex mt={{ base: 1, md: 2 }} align="center" gap={2} minW={0}>
            <Box boxSize="6px" flexShrink={0} borderRadius="full" bg={dotColor} />
            <Text
              color={helperColor}
              fontSize={{ base: "11px", md: "xs" }}
              noOfLines={1}
            >
              {helper}
            </Text>
          </Flex>
        )}
      </Stat>
    </MotionBox>
  );
}