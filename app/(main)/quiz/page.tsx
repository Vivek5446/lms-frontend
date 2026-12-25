"use client";

import {
  Badge,
  Box,
  Button,
  Center,
  Container,
  Flex,
  Heading,
  HStack,
  Icon,
  Input,
  InputGroup,
  InputLeftElement,
  SimpleGrid,
  Skeleton,
  Text,
  useColorModeValue,
  useToast,
  VStack,
} from "@chakra-ui/react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  FiChevronRight,
  FiClock,
  FiFileText,
  FiSearch,
  FiShield,
} from "react-icons/fi";
import { useDevToolsBlocker } from "../../hooks/useDevToolsBlocker";
import QuizCatalogHero from "./component/QuizCatalogHero";

type QuizFilter = "all" | "timed" | "proctored";

function formatVisibility(value?: string) {
  if (!value) return "Assessment";
  const text = String(value).replace(/[_-]/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default function LearnerQuizListPage() {
  useDevToolsBlocker();

  const router = useRouter();
  const toast = useToast();
  const listSectionRef = useRef<HTMLDivElement | null>(null);

  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<QuizFilter>("all");

  // Clean surface & typography tokens
  const pageBg = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const softBg = useColorModeValue("gray.50", "whiteAlpha.50");
  const borderColor = useColorModeValue("gray.200", "whiteAlpha.100");
  const hoverBorderColor = useColorModeValue("brand.300", "brand.400");
  const primaryText = useColorModeValue("gray.900", "gray.50");
  const secondaryText = useColorModeValue("gray.600", "gray.300");
  const mutedText = useColorModeValue("gray.500", "gray.400");
  const pillActiveBg = useColorModeValue("brand.50", "whiteAlpha.150");
  const pillActiveBorder = useColorModeValue("brand.300", "brand.400");
  const pillActiveColor = useColorModeValue("brand.700", "brand.200");
  const cardShadow = useColorModeValue("0 6px 20px rgba(15, 23, 42, 0.05)", "none");

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const response = await axios.get("/quiz");
        const activeQuizzes = (response.data?.data?.data || []).filter(
          (q: any) => q.isActive
        );
        setQuizzes(activeQuizzes);
      } catch {
        toast({ title: "Failed to load quizzes", status: "error" });
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, [toast]);

  const stats = useMemo(() => {
    const timed = quizzes.filter(
      (q) =>
        (q.settings?.timerType === "OVERALL" &&
          q.settings?.overallTimeLimitMinutes > 0) ||
        (q.settings?.timerType === "PER_QUESTION" &&
          q.settings?.perQuestionTimeLimitSeconds > 0)
    ).length;
    const proctored = quizzes.filter(
      (q) =>
        q.settings?.security?.disableCopyPaste ||
        q.settings?.security?.enforceFullScreen
    ).length;
    return {
      total: quizzes.length,
      timed,
      proctored,
    };
  }, [quizzes]);

  const filteredQuizzes = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return quizzes.filter((quiz) => {
      const isTimed =
        (quiz.settings?.timerType === "OVERALL" &&
          quiz.settings?.overallTimeLimitMinutes > 0) ||
        (quiz.settings?.timerType === "PER_QUESTION" &&
          quiz.settings?.perQuestionTimeLimitSeconds > 0);
      const isProctored = Boolean(
        quiz.settings?.security?.disableCopyPaste ||
          quiz.settings?.security?.enforceFullScreen
      );

      if (activeFilter === "timed" && !isTimed) return false;
      if (activeFilter === "proctored" && !isProctored) return false;
      if (!qLower) return true;
      return (
        String(quiz.title || "").toLowerCase().includes(qLower) ||
        String(quiz.description || "").toLowerCase().includes(qLower)
      );
    });
  }, [quizzes, searchQuery, activeFilter]);

  const scrollToList = () => {
    listSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const filterChips: { key: QuizFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: stats.total },
    { key: "timed", label: "Timed", count: stats.timed },
    { key: "proctored", label: "Proctored", count: stats.proctored },
  ];

  return (
    <Box minH="100vh" bg={pageBg} pb={{ base: 14, md: 20 }} color={primaryText}>
      <QuizCatalogHero
        totalQuizzes={stats.total}
        timedQuizzes={stats.timed}
        proctoredQuizzes={stats.proctored}
        loading={loading}
        onBrowseAssessments={scrollToList}
      />

      {/* Main Content */}
      <Container
        ref={listSectionRef}
        maxW="1480px"
        px={{ base: 4, sm: 6, md: 8, lg: 12, xl: 16 }}
        pt={{ base: 5, md: 8 }}
      >
        {/* Search & Filter Bar */}
        {!loading && quizzes.length > 0 && (
          <Flex
            direction={{ base: "column", sm: "row" }}
            justify="space-between"
            align={{ base: "stretch", sm: "center" }}
            gap={{ base: 2.5, md: 4 }}
            mb={{ base: 4, md: 6 }}
          >
            <InputGroup size="sm" maxW={{ base: "full", sm: "300px" }}>
              <InputLeftElement pointerEvents="none">
                <Icon as={FiSearch} color={mutedText} boxSize={3.5} />
              </InputLeftElement>
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search assessments..."
                bg={cardBg}
                borderColor={borderColor}
                borderRadius="xl"
                fontSize="xs"
                focusBorderColor="brand.500"
              />
            </InputGroup>

            <HStack spacing={1.5} overflowX="auto" flexShrink={0}>
              {filterChips.map((chip) => {
                const selected = activeFilter === chip.key;
                return (
                  <Button
                    key={chip.key}
                    size="xs"
                    h="32px"
                    px={3}
                    borderRadius="full"
                    variant="outline"
                    borderColor={selected ? pillActiveBorder : borderColor}
                    bg={selected ? pillActiveBg : cardBg}
                    color={selected ? pillActiveColor : secondaryText}
                    fontWeight="500"
                    onClick={() => setActiveFilter(chip.key)}
                    _hover={{ bg: selected ? pillActiveBg : softBg }}
                  >
                    {chip.label}
                    <Text
                      as="span"
                      ml={1.5}
                      fontSize="11px"
                      opacity={0.75}
                      sx={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {chip.count}
                    </Text>
                  </Button>
                );
              })}
            </HStack>
          </Flex>
        )}

        {loading ? (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={{ base: 3.5, md: 5 }}>
            {Array.from({ length: 6 }).map((_, index) => (
              <Box
                key={index}
                bg={cardBg}
                p={{ base: 4, md: 6 }}
                borderRadius="2xl"
                borderWidth="1px"
                borderColor={borderColor}
              >
                <Skeleton h="18px" w="84px" borderRadius="full" mb={4} />
                <Skeleton h="20px" w="75%" mb={2} />
                <Skeleton h="14px" w="95%" mb={1.5} />
                <Skeleton h="14px" w="65%" mb={6} />
                <Flex justify="space-between" align="center" pt={4} borderTopWidth="1px" borderColor={borderColor}>
                  <Skeleton h="14px" w="90px" />
                  <Skeleton h="32px" w="74px" borderRadius="lg" />
                </Flex>
              </Box>
            ))}
          </SimpleGrid>
        ) : quizzes.length === 0 ? (
          <Center
            py={{ base: 14, md: 20 }}
            px={4}
            bg={cardBg}
            borderRadius="2xl"
            borderWidth="1px"
            borderColor={borderColor}
            textAlign="center"
          >
            <VStack spacing={3}>
              <Center boxSize={14} bg={softBg} borderRadius="2xl">
                <Icon as={FiFileText} boxSize={6} color={mutedText} />
              </Center>
              <Heading fontSize="md" fontWeight="600" color={primaryText}>
                No assessments available right now
              </Heading>
              <Text color={mutedText} fontSize="sm" maxW="sm">
                New quizzes and skill checks will appear here once published.
              </Text>
            </VStack>
          </Center>
        ) : filteredQuizzes.length === 0 ? (
          <Center
            py={12}
            px={4}
            bg={cardBg}
            borderRadius="2xl"
            borderWidth="1px"
            borderColor={borderColor}
            textAlign="center"
          >
            <VStack spacing={2}>
              <Text fontSize="sm" fontWeight="500" color={primaryText}>
                No matching assessments
              </Text>
              <Text fontSize="xs" color={mutedText}>
                Try clearing your search or switching the filter.
              </Text>
              <Button
                size="xs"
                variant="ghost"
                colorScheme="brand"
                fontWeight="500"
                onClick={() => {
                  setSearchQuery("");
                  setActiveFilter("all");
                }}
              >
                Clear filters
              </Button>
            </VStack>
          </Center>
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={{ base: 3.5, md: 5 }}>
            {filteredQuizzes.map((quiz) => {
              const overallMins =
                quiz.settings?.timerType === "OVERALL" &&
                quiz.settings?.overallTimeLimitMinutes > 0
                  ? quiz.settings.overallTimeLimitMinutes
                  : null;
              const perQSecs =
                quiz.settings?.timerType === "PER_QUESTION" &&
                quiz.settings?.perQuestionTimeLimitSeconds > 0
                  ? quiz.settings.perQuestionTimeLimitSeconds
                  : null;
              const isProctored = Boolean(
                quiz.settings?.security?.disableCopyPaste ||
                  quiz.settings?.security?.enforceFullScreen
              );

              return (
                <Box
                  key={quiz._id}
                  bg={cardBg}
                  p={{ base: 4, md: 6 }}
                  borderRadius="2xl"
                  boxShadow={cardShadow}
                  borderWidth="1px"
                  borderColor={borderColor}
                  display="flex"
                  flexDirection="column"
                  transition="border-color 0.2s, transform 0.2s, box-shadow 0.2s"
                  _hover={{
                    borderColor: hoverBorderColor,
                    cursor: "pointer",
                    transform: "translateY(-2px)",
                    boxShadow: "md",
                  }}
                  onClick={() => router.push(`/quiz/take?id=${quiz._id}`)}
                  position="relative"
                  overflow="hidden"
                >
                  <Box
                    position="absolute"
                    top={0}
                    left={0}
                    right={0}
                    h="3px"
                    bg={quiz.theme?.primaryColor || "brand.500"}
                  />

                  <HStack justify="space-between" mb={3.5} mt={1} gap={2} flexWrap="wrap">
                    <Badge
                      colorScheme="brand"
                      variant="subtle"
                      borderRadius="full"
                      px={2.5}
                      py={0.5}
                      fontSize="11px"
                      fontWeight="500"
                      textTransform="none"
                    >
                      {formatVisibility(quiz.visibility)}
                    </Badge>

                    <HStack spacing={3}>
                      {overallMins && (
                        <Flex align="center" color={mutedText} fontSize="xs" fontWeight="500">
                          <Icon as={FiClock} mr={1} color="orange.400" boxSize={3.5} />
                          {overallMins}m
                        </Flex>
                      )}
                      {perQSecs && (
                        <Flex align="center" color={mutedText} fontSize="xs" fontWeight="500">
                          <Icon as={FiClock} mr={1} color="orange.400" boxSize={3.5} />
                          {perQSecs}s/Q
                        </Flex>
                      )}
                      {isProctored && (
                        <Flex align="center" color="red.500" fontSize="xs" fontWeight="500">
                          <Icon as={FiShield} mr={1} boxSize={3.5} />
                          Proctored
                        </Flex>
                      )}
                    </HStack>
                  </HStack>

                  <Heading
                    fontSize={{ base: "md", md: "lg" }}
                    mb={2}
                    fontWeight="600"
                    color={primaryText}
                    lineHeight="1.35"
                    noOfLines={2}
                  >
                    {quiz.title}
                  </Heading>

                  <Text
                    color={mutedText}
                    mb={{ base: 5, md: 6 }}
                    noOfLines={2}
                    fontSize="sm"
                    flex="1"
                    lineHeight="1.6"
                  >
                    {quiz.description ||
                      "Take this assessment to test your understanding and track your progress."}
                  </Text>

                  <HStack
                    justify="space-between"
                    align="center"
                    mt="auto"
                    pt={3.5}
                    borderTopWidth="1px"
                    borderColor={borderColor}
                  >
                    <HStack spacing={2} color={mutedText}>
                      <Center boxSize={7} bg={softBg} borderRadius="lg">
                        <Icon as={FiFileText} boxSize={3.5} color="brand.500" />
                      </Center>
                      <Text
                        fontSize="xs"
                        fontWeight="500"
                        sx={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {quiz.questionCount || 0}{" "}
                        {quiz.questionCount === 1 ? "question" : "questions"}
                      </Text>
                    </HStack>

                    <Button
                      colorScheme="brand"
                      variant="solid"
                      size="sm"
                      h="34px"
                      rightIcon={<FiChevronRight size={15} />}
                      fontWeight="500"
                      borderRadius="lg"
                      px={4}
                    >
                      Start
                    </Button>
                  </HStack>
                </Box>
              );
            })}
          </SimpleGrid>
        )}
      </Container>
    </Box>
  );
}
