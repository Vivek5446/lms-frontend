"use client";

import {
  Box,
  Button,
  Flex,
  Grid,
  Heading,
  HStack,
  Icon,
  SimpleGrid,
  Stack,
  Text,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import React from "react";
import {
  FiArrowRight,
  FiAward,
  FiCheckCircle,
  FiClock,
  FiFileText,
  FiHelpCircle,
  FiShield,
  FiZap,
} from "react-icons/fi";

interface QuizCatalogHeroProps {
  totalQuizzes: number;
  timedQuizzes: number;
  proctoredQuizzes: number;
  loading?: boolean;
  onBrowseAssessments: () => void;
}

const QuizCatalogHero: React.FC<QuizCatalogHeroProps> = ({
  totalQuizzes,
  timedQuizzes,
  proctoredQuizzes,
  loading = false,
  onBrowseAssessments,
}) => {
  const heroBg = useColorModeValue(
    "linear-gradient(125deg, var(--chakra-colors-brand-50) 0%, var(--chakra-colors-white) 52%, #FFFBEB 100%)",
    "linear-gradient(125deg, var(--chakra-colors-gray-900) 0%, var(--chakra-colors-gray-800) 58%, var(--chakra-colors-brand-900) 100%)"
  );
  const dotColor = useColorModeValue(
    "rgba(15, 23, 42, 0.06)",
    "rgba(255, 255, 255, 0.05)"
  );
  const cardBg = useColorModeValue("white", "gray.800");
  const backCardBg = useColorModeValue("brand.100", "whiteAlpha.100");
  const softBg = useColorModeValue("gray.50", "whiteAlpha.50");
  const pillBg = useColorModeValue("brand.50", "whiteAlpha.100");
  const pillBorder = useColorModeValue("brand.200", "whiteAlpha.200");
  const pillText = useColorModeValue("brand.700", "brand.200");
  const borderColor = useColorModeValue("gray.200", "whiteAlpha.100");
  const primaryText = useColorModeValue("gray.900", "gray.50");
  const secondaryText = useColorModeValue("gray.600", "gray.300");
  const mutedText = useColorModeValue("gray.500", "gray.400");
  const correctBg = useColorModeValue("green.50", "rgba(72, 187, 120, 0.14)");
  const correctBorder = useColorModeValue("green.200", "green.700");
  const correctText = useColorModeValue("green.700", "green.300");
  const floatingAmberBg = useColorModeValue("orange.50", "orange.900");
  const floatingAmberBorder = useColorModeValue("orange.200", "orange.700");
  const floatingTealBg = useColorModeValue("teal.50", "teal.900");
  const floatingTealBorder = useColorModeValue("teal.200", "teal.700");
  const cardShadow = useColorModeValue(
    "0 14px 32px -12px rgba(15, 23, 42, 0.12)",
    "0 14px 32px -12px rgba(0, 0, 0, 0.45)"
  );
  const ctaShadow = useColorModeValue(
    "0 4px 0 0 var(--chakra-colors-brand-700)",
    "0 4px 0 0 var(--chakra-colors-brand-800)"
  );

  const stats = [
    {
      label: "Total",
      value: totalQuizzes,
      icon: FiFileText,
      color: "brand.500",
      bg: useColorModeValue("brand.50", "whiteAlpha.100"),
    },
    {
      label: "Timed",
      value: timedQuizzes,
      icon: FiClock,
      color: "orange.400",
      bg: useColorModeValue("orange.50", "whiteAlpha.100"),
    },
    {
      label: "Proctored",
      value: proctoredQuizzes,
      icon: FiShield,
      color: "teal.500",
      bg: useColorModeValue("teal.50", "whiteAlpha.100"),
    },
  ];

  return (
    <Box
      as="section"
      position="relative"
      overflow="hidden"
      background={heroBg}
      borderBottomWidth="1px"
      borderColor={borderColor}
    >
      {/* Subtle playful dot-grid pattern */}
      <Box
        position="absolute"
        inset={0}
        pointerEvents="none"
        backgroundImage={`radial-gradient(${dotColor} 1.25px, transparent 1.25px)`}
        backgroundSize="22px 22px"
      />

      {/* Soft ambient color blobs */}
      <Box
        position="absolute"
        top="-70px"
        left="-40px"
        w="240px"
        h="240px"
        borderRadius="full"
        bg="brand.400"
        opacity={useColorModeValue(0.08, 0.12)}
        filter="blur(60px)"
        pointerEvents="none"
      />
      <Box
        position="absolute"
        bottom="-80px"
        right="8%"
        w="220px"
        h="220px"
        borderRadius="full"
        bg="orange.300"
        opacity={useColorModeValue(0.14, 0.08)}
        filter="blur(60px)"
        pointerEvents="none"
      />

      <Grid
        position="relative"
        px={{ base: 4, sm: 6, md: 8, lg: 12, xl: 16 }}
        py={{ base: 6, md: 16 }}
        templateColumns={{ base: "1fr", lg: "minmax(0, 1.15fr) 390px" }}
        gap={{ base: 6, lg: 10 }}
        alignItems="center"
      >
        {/* Left: Copy & CTA */}
        <VStack align="flex-start" spacing={0} maxW={{ base: "100%", lg: "600px" }}>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <HStack
              spacing={2}
              mb={3}
              px={3}
              py={1}
              bg={pillBg}
              borderWidth="1px"
              borderColor={pillBorder}
              borderRadius="full"
            >
              <motion.div
                animate={{ rotate: [0, -12, 12, -6, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 3 }}
                style={{ display: "flex", alignItems: "center" }}
              >
                <Icon as={FiZap} boxSize={3.5} color="orange.400" />
              </motion.div>
              <Text fontSize="xs" fontWeight="600" color={pillText} letterSpacing="0.01em">
                Interactive skill assessments
              </Text>
            </HStack>
          </motion.div>

          <Heading
            as="h1"
            fontSize={{ base: "2xl", sm: "3xl", xl: "4xl" }}
            fontWeight="700"
            lineHeight={{ base: "1.2", md: "1.15" }}
            letterSpacing="-0.025em"
            color={primaryText}
          >
            Test your skills with{" "}
            <Box as="span" position="relative" display="inline-block" color="brand.500">
              focused assessments
              {/* Playful hand-drawn-style curved underline */}
              <Box
                as="svg"
                viewBox="0 0 220 12"
                fill="none"
                position="absolute"
                left={0}
                bottom="-4px"
                w="100%"
                h="8px"
                pointerEvents="none"
              >
                <motion.path
                  d="M3 8.5C58 2.5 162 2.5 217 8.5"
                  stroke="var(--chakra-colors-orange-400)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, ease: "easeOut", delay: 0.2 }}
                />
              </Box>
            </Box>
          </Heading>

          <Text
            mt={3}
            maxW="500px"
            color={secondaryText}
            fontSize={{ base: "sm", md: "md" }}
            fontWeight="400"
            lineHeight="1.55"
          >
            Pick a quiz below to challenge yourself, sharpen core concepts, and
            watch your progress level up.
          </Text>

          <Stack
            direction={{ base: "column", sm: "row" }}
            mt={5}
            spacing={{ base: 3, sm: 4 }}
            w={{ base: "100%", sm: "auto" }}
            align={{ base: "stretch", sm: "center" }}
          >
            <Button
              colorScheme="brand"
              h="42px"
              px={5}
              borderRadius="xl"
              fontSize="sm"
              fontWeight="600"
              boxShadow={ctaShadow}
              rightIcon={<FiArrowRight size={16} />}
              onClick={onBrowseAssessments}
              transition="transform 0.15s ease, box-shadow 0.15s ease"
              _hover={{
                transform: "translateY(-2px)",
              }}
              _active={{
                transform: "translateY(1px)",
                boxShadow: "none",
              }}
            >
              Browse assessments
            </Button>

            <HStack spacing={2} color={mutedText} px={1}>
              <Box
                w="8px"
                h="8px"
                borderRadius="full"
                bg="green.400"
                flexShrink={0}
              />
              <Text
                fontSize="sm"
                fontWeight="500"
                sx={{ fontVariantNumeric: "tabular-nums" }}
              >
                {loading
                  ? "Loading assessments..."
                  : `${totalQuizzes} ${totalQuizzes === 1 ? "assessment" : "assessments"} ready`}
              </Text>
            </HStack>
          </Stack>
        </VStack>

        {/* Right: Playful Animated Mini-Quiz Stage (desktop) */}
        <Box
          display={{ base: "none", lg: "block" }}
          position="relative"
          py={2}
          px={2}
        >
          {/* Floating "?" Quiz Token (Top Right) */}
          <motion.div
            animate={{ y: [0, -7, 0], rotate: [8, 14, 8] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: "absolute",
              top: "-6px",
              right: "-4px",
              zIndex: 3,
            }}
          >
            <Flex
              w="38px"
              h="38px"
              borderRadius="xl"
              bg={floatingAmberBg}
              borderWidth="1.5px"
              borderColor={floatingAmberBorder}
              align="center"
              justify="center"
              boxShadow="sm"
            >
              <Icon as={FiHelpCircle} boxSize={5} color="orange.400" />
            </Flex>
          </motion.div>

          {/* Floating Award Token (Bottom Left) */}
          <motion.div
            animate={{ y: [0, 6, 0], rotate: [-8, -2, -8] }}
            transition={{
              duration: 4.2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.4,
            }}
            style={{
              position: "absolute",
              bottom: "-4px",
              left: "-8px",
              zIndex: 3,
            }}
          >
            <Flex
              w="36px"
              h="36px"
              borderRadius="xl"
              bg={floatingTealBg}
              borderWidth="1.5px"
              borderColor={floatingTealBorder}
              align="center"
              justify="center"
              boxShadow="sm"
            >
              <Icon as={FiAward} boxSize={4.5} color="teal.500" />
            </Flex>
          </motion.div>

          {/* Tilted Flashcard Backdrop */}
          <Box
            position="absolute"
            inset="10px 8px"
            bg={backCardBg}
            borderRadius="2xl"
            transform="rotate(-2.5deg)"
            zIndex={0}
          />

          {/* Foreground Interactive-Style Quiz Card */}
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            style={{ position: "relative", zIndex: 1 }}
          >
            <Box
              bg={cardBg}
              borderWidth="1px"
              borderColor={borderColor}
              borderRadius="2xl"
              p={4}
              boxShadow={cardShadow}
            >
              {/* Mini quiz header + animated progress bar */}
              <Flex justify="space-between" align="center" mb={2.5}>
                <HStack spacing={2}>
                  <Text fontSize="xs" fontWeight="700" color={primaryText}>
                    Quiz Snapshot
                  </Text>
                  <Box
                    px={2}
                    py={0.5}
                    borderRadius="full"
                    bg={pillBg}
                    color={pillText}
                    fontSize="10px"
                    fontWeight="700"
                  >
                    READY
                  </Box>
                </HStack>

                <HStack spacing={1}>
                  <Box w="18px" h="5px" borderRadius="full" bg="brand.400" />
                  <Box w="18px" h="5px" borderRadius="full" bg="orange.400" />
                  <Box w="10px" h="5px" borderRadius="full" bg={softBg} />
                </HStack>
              </Flex>

              {/* Playful micro quiz option preview */}
              <HStack spacing={2} mb={3}>
                <Flex
                  flex={1}
                  align="center"
                  gap={2}
                  px={2.5}
                  py={2}
                  bg={softBg}
                  borderWidth="1px"
                  borderColor={borderColor}
                  borderRadius="xl"
                >
                  <Flex
                    w="20px"
                    h="20px"
                    borderRadius="md"
                    bg={cardBg}
                    borderWidth="1px"
                    borderColor={borderColor}
                    align="center"
                    justify="center"
                    fontSize="10px"
                    fontWeight="700"
                    color={mutedText}
                  >
                    A
                  </Flex>
                  <Box h="6px" flex={1} borderRadius="full" bg={borderColor} />
                </Flex>

                <motion.div
                  animate={{ scale: [1, 1.03, 1] }}
                  transition={{
                    duration: 2.6,
                    repeat: Infinity,
                    repeatDelay: 1.8,
                  }}
                  style={{ flex: 1 }}
                >
                  <Flex
                    align="center"
                    justify="space-between"
                    gap={2}
                    px={2.5}
                    py={2}
                    bg={correctBg}
                    borderWidth="1px"
                    borderColor={correctBorder}
                    borderRadius="xl"
                  >
                    <HStack spacing={2}>
                      <Flex
                        w="20px"
                        h="20px"
                        borderRadius="md"
                        bg="green.500"
                        color="white"
                        align="center"
                        justify="center"
                        fontSize="10px"
                        fontWeight="700"
                      >
                        B
                      </Flex>
                      <Text fontSize="xs" fontWeight="600" color={correctText}>
                        Nailed it
                      </Text>
                    </HStack>
                    <Icon as={FiCheckCircle} boxSize={3.5} color="green.500" />
                  </Flex>
                </motion.div>
              </HStack>

              {/* Compact 3-column real stats */}
              <SimpleGrid columns={3} spacing={2}>
                {stats.map((item) => (
                  <VStack
                    key={item.label}
                    spacing={0.5}
                    py={2.5}
                    px={2}
                    bg={softBg}
                    borderRadius="xl"
                    align="center"
                  >
                    <Flex
                      w="26px"
                      h="26px"
                      borderRadius="lg"
                      bg={item.bg}
                      align="center"
                      justify="center"
                      mb={0.5}
                    >
                      <Icon as={item.icon} color={item.color} boxSize={3.5} />
                    </Flex>
                    <Text
                      fontSize="md"
                      fontWeight="700"
                      color={primaryText}
                      lineHeight="1.2"
                      sx={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {loading ? "—" : item.value}
                    </Text>
                    <Text fontSize="11px" fontWeight="500" color={mutedText}>
                      {item.label}
                    </Text>
                  </VStack>
                ))}
              </SimpleGrid>
            </Box>
          </motion.div>
        </Box>
      </Grid>
    </Box>
  );
};

export default QuizCatalogHero;
