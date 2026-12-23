"use client";

import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Badge,
  Box,
  Button,
  Center,
  Divider,
  Flex,
  Heading,
  HStack,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  Skeleton,
  SkeletonCircle,
  Stack,
  Switch,
  Text,
  Tooltip,
  useColorModeValue,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  FiArrowLeft,
  FiClipboard,
  FiClock,
  FiEdit2,
  FiGlobe,
  FiPlus,
  FiSearch,
  FiTrash2,
} from "react-icons/fi";

type StatusFilter = "all" | "active" | "inactive";

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatVisibility(value?: string) {
  if (!value) return "Private";
  const text = String(value).replace(/[_-]/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default function QuizDashboardPage() {
  const router = useRouter();
  const toast = useToast();

  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  // Consistent calm tokens (matching Dashboard & Users pages)
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const softBorder = useColorModeValue("gray.100", "whiteAlpha.100");
  const headingColor = useColorModeValue("gray.800", "gray.100");
  const subColor = useColorModeValue("gray.500", "gray.400");
  const backBg = useColorModeValue("gray.50", "whiteAlpha.100");
  const backHoverBg = useColorModeValue("gray.100", "whiteAlpha.200");
  const backColor = useColorModeValue("gray.600", "gray.300");
  const activeIconBg = useColorModeValue("brand.50", "whiteAlpha.100");
  const activeIconColor = useColorModeValue("brand.600", "brand.300");
  const inactiveIconBg = useColorModeValue("gray.100", "whiteAlpha.100");
  const inactiveIconColor = useColorModeValue("gray.400", "gray.500");
  const hoverBorder = useColorModeValue("brand.200", "brand.400");
  const livePillBg = useColorModeValue("green.50", "rgba(72, 187, 120, 0.12)");
  const livePillBorder = useColorModeValue("green.100", "rgba(72, 187, 120, 0.25)");
  const livePillColor = useColorModeValue("green.700", "green.300");
  const offPillBg = useColorModeValue("gray.50", "whiteAlpha.50");
  const editHoverBg = useColorModeValue("brand.50", "whiteAlpha.100");
  const deleteHoverBg = useColorModeValue("red.50", "rgba(239, 68, 68, 0.12)");
  const inputBg = useColorModeValue("white", "gray.800");
  const pillActiveBg = useColorModeValue("brand.50", "whiteAlpha.150");
  const pillActiveBorder = useColorModeValue("brand.300", "brand.400");
  const pillActiveColor = useColorModeValue("brand.600", "brand.200");

  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure();
  const deleteCancelRef = useRef<HTMLButtonElement>(null);
  const [quizToDelete, setQuizToDelete] = useState<string | null>(null);

  const {
    isOpen: isStatusOpen,
    onOpen: onStatusOpen,
    onClose: onStatusClose,
  } = useDisclosure();
  const statusCancelRef = useRef<HTMLButtonElement>(null);
  const [quizToToggle, setQuizToToggle] = useState<any>(null);
  const [targetStatus, setTargetStatus] = useState<boolean>(false);

  const fetchQuizzes = async () => {
    setIsFetching(true);
    try {
      const response = await axios.get("/quiz");
      setQuizzes(response.data?.data?.data || []);
    } catch {
      toast({ title: "Failed to load quizzes", status: "error" });
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const counts = useMemo(() => {
    const active = quizzes.filter((q) => q.isActive ?? true).length;
    return {
      all: quizzes.length,
      active,
      inactive: quizzes.length - active,
    };
  }, [quizzes]);

  const filteredQuizzes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return quizzes.filter((quiz) => {
      const isActive = quiz.isActive ?? true;
      if (statusFilter === "active" && !isActive) return false;
      if (statusFilter === "inactive" && isActive) return false;
      if (!query) return true;
      return String(quiz.title || "").toLowerCase().includes(query);
    });
  }, [quizzes, searchQuery, statusFilter]);

  const triggerDelete = (id: string) => {
    setQuizToDelete(id);
    onDeleteOpen();
  };

  const triggerToggleStatus = (quiz: any, newStatus: boolean) => {
    setQuizToToggle(quiz);
    setTargetStatus(newStatus);
    onStatusOpen();
  };

  const handleDeleteQuiz = async () => {
    if (!quizToDelete) return;
    try {
      await axios.delete(`/quiz/${quizToDelete}`);
      toast({ title: "Quiz deleted", status: "success", duration: 2000 });
      fetchQuizzes();
    } catch {
      toast({ title: "Failed to delete quiz", status: "error" });
    } finally {
      onDeleteClose();
      setQuizToDelete(null);
    }
  };

  const handleConfirmToggleActive = async () => {
    if (!quizToToggle) return;
    const prev = quizzes;
    try {
      setQuizzes(
        quizzes.map((q) =>
          q._id === quizToToggle._id ? { ...q, isActive: targetStatus } : q
        )
      );
      await axios.patch(`/quiz/${quizToToggle._id}/status`, {
        isActive: targetStatus,
      });
      toast({
        title: `Quiz ${targetStatus ? "activated" : "deactivated"}`,
        status: targetStatus ? "success" : "info",
        duration: 2000,
      });
    } catch {
      setQuizzes(prev);
      toast({ title: "Failed to update quiz status", status: "error" });
    } finally {
      onStatusClose();
      setQuizToToggle(null);
    }
  };

  const filterOptions: { key: StatusFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: counts.all },
    { key: "active", label: "Live", count: counts.active },
    { key: "inactive", label: "Off", count: counts.inactive },
  ];

  return (
    <Box bg="transparent" minW={0}>
      <Stack spacing={{ base: 3, md: 4 }}>
        {/* Header (matches UsersHeader layout) */}
        <Box
          bg={cardBg}
          borderWidth="1px"
          borderColor={borderColor}
          borderRadius={{ base: "xl", md: "2xl" }}
          px={{ base: 2.5, md: 4 }}
          py={{ base: 2, md: 3 }}
          boxShadow="xs"
        >
          <Flex
            direction="row"
            justify="space-between"
            align="center"
            gap={{ base: 2, sm: 4 }}
          >
            <HStack spacing={{ base: 2.5, md: 3 }} align="center" minW={0}>
              <IconButton
                aria-label="Go back"
                icon={<FiArrowLeft size={16} />}
                onClick={() => window.history.back()}
                size="sm"
                w={{ base: "32px", md: "36px" }}
                h={{ base: "32px", md: "36px" }}
                borderRadius="lg"
                bg={backBg}
                color={backColor}
                borderWidth="1px"
                borderColor={borderColor}
                _hover={{ bg: backHoverBg }}
                flexShrink={0}
              />
              <Box minW={0}>
                <Heading
                  as="h1"
                  fontSize={{ base: "md", md: "xl" }}
                  fontWeight="600"
                  color={headingColor}
                  letterSpacing="-0.01em"
                  lineHeight="1.2"
                  noOfLines={1}
                >
                  Quizzes
                </Heading>
                <Text
                  display={{ base: "none", sm: "block" }}
                  fontSize="13px"
                  fontWeight="400"
                  color={subColor}
                  mt={0.5}
                  noOfLines={1}
                >
                  Manage assessments, visibility, and status
                </Text>
              </Box>
            </HStack>

            <Box flexShrink={0}>
              <Tooltip label="Create quiz" hasArrow>
                <IconButton
                  display={{ base: "inline-flex", sm: "none" }}
                  aria-label="Create quiz"
                  icon={<Icon as={FiPlus} boxSize={4} />}
                  onClick={() => router.push("/dashboard/quiz/create")}
                  size="sm"
                  w="34px"
                  h="34px"
                  borderRadius="lg"
                  colorScheme="brand"
                  boxShadow="xs"
                />
              </Tooltip>
              <Button
                display={{ base: "none", sm: "inline-flex" }}
                leftIcon={<Icon as={FiPlus} boxSize={4} />}
                onClick={() => router.push("/dashboard/quiz/create")}
                size="sm"
                h="38px"
                px={4}
                borderRadius="xl"
                colorScheme="brand"
                fontWeight="500"
                fontSize="sm"
                boxShadow="xs"
              >
                Create quiz
              </Button>
            </Box>
          </Flex>
        </Box>

        {/* Search & status filter bar */}
        {!isFetching && quizzes.length > 0 && (
          <Flex
            direction={{ base: "column", sm: "row" }}
            justify="space-between"
            align={{ base: "stretch", sm: "center" }}
            gap={{ base: 2, md: 3 }}
          >
            <InputGroup size="sm" maxW={{ base: "full", sm: "280px" }}>
              <InputLeftElement pointerEvents="none">
                <Icon as={FiSearch} color={subColor} boxSize={3.5} />
              </InputLeftElement>
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search quizzes..."
                bg={inputBg}
                borderColor={borderColor}
                borderRadius="xl"
                fontSize="xs"
                _focus={{
                  borderColor: "brand.500",
                  boxShadow: "0 0 0 1px var(--chakra-colors-brand-500)",
                }}
              />
            </InputGroup>

            <HStack spacing={1.5} overflowX="auto" flexShrink={0}>
              {filterOptions.map((option) => {
                const selected = statusFilter === option.key;
                return (
                  <Button
                    key={option.key}
                    size="xs"
                    h="30px"
                    px={3}
                    borderRadius="full"
                    variant="outline"
                    borderColor={selected ? pillActiveBorder : borderColor}
                    bg={selected ? pillActiveBg : cardBg}
                    color={selected ? pillActiveColor : subColor}
                    fontWeight="500"
                    onClick={() => setStatusFilter(option.key)}
                    _hover={{ bg: selected ? pillActiveBg : backBg }}
                  >
                    {option.label}
                    <Text
                      as="span"
                      ml={1.5}
                      fontSize="11px"
                      opacity={0.75}
                      sx={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {option.count}
                    </Text>
                  </Button>
                );
              })}
            </HStack>
          </Flex>
        )}

        {/* Main Content */}
        {isFetching ? (
          <Stack spacing={{ base: 2.5, md: 3 }}>
            {Array.from({ length: 4 }).map((_, index) => (
              <Box
                key={index}
                bg={cardBg}
                borderWidth="1px"
                borderColor={borderColor}
                borderRadius="xl"
                p={{ base: 3.5, md: 4 }}
              >
                <Flex justify="space-between" align="center" gap={4}>
                  <HStack spacing={3} flex={1}>
                    <SkeletonCircle size="40px" borderRadius="xl" />
                    <Box flex={1}>
                      <Skeleton h="14px" w={{ base: "60%", md: "220px" }} mb={2} />
                      <Skeleton h="11px" w={{ base: "45%", md: "160px" }} />
                    </Box>
                  </HStack>
                  <Skeleton h="28px" w="96px" borderRadius="lg" display={{ base: "none", sm: "block" }} />
                </Flex>
              </Box>
            ))}
          </Stack>
        ) : quizzes.length === 0 ? (
          <Center
            flexDirection="column"
            py={{ base: 14, md: 20 }}
            px={4}
            bg={cardBg}
            borderWidth="1px"
            borderColor={borderColor}
            borderRadius="2xl"
            textAlign="center"
          >
            <Flex
              w="56px"
              h="56px"
              bg={inactiveIconBg}
              color={subColor}
              borderRadius="2xl"
              align="center"
              justify="center"
              mb={4}
            >
              <Icon as={FiClipboard} boxSize={6} />
            </Flex>
            <Heading fontSize="md" fontWeight="600" color={headingColor} mb={1}>
              No quizzes yet
            </Heading>
            <Text fontSize="sm" color={subColor} mb={5}>
              Create your first assessment to get started.
            </Text>
            <Button
              size="sm"
              h="38px"
              px={4}
              borderRadius="xl"
              leftIcon={<FiPlus size={15} />}
              colorScheme="brand"
              fontWeight="500"
              onClick={() => router.push("/dashboard/quiz/create")}
            >
              Create quiz
            </Button>
          </Center>
        ) : filteredQuizzes.length === 0 ? (
          <Center
            flexDirection="column"
            py={12}
            px={4}
            bg={cardBg}
            borderWidth="1px"
            borderColor={borderColor}
            borderRadius="2xl"
            textAlign="center"
          >
            <Text fontSize="sm" fontWeight="500" color={headingColor} mb={1}>
              No matching quizzes
            </Text>
            <Text fontSize="xs" color={subColor} mb={3}>
              Try adjusting your search or status filter.
            </Text>
            <Button
              size="xs"
              variant="ghost"
              colorScheme="purple"
              fontWeight="500"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
              }}
            >
              Clear filters
            </Button>
          </Center>
        ) : (
          <Stack spacing={{ base: 2.5, md: 3 }}>
            {filteredQuizzes.map((quiz) => {
              const isActive = quiz.isActive ?? true;

              return (
                <Box
                  key={quiz._id}
                  bg={cardBg}
                  borderWidth="1px"
                  borderColor={borderColor}
                  borderRadius={{ base: "xl", md: "2xl" }}
                  p={{ base: 3.5, md: 4 }}
                  boxShadow="xs"
                  transition="border-color 0.2s, box-shadow 0.2s"
                  _hover={{ borderColor: hoverBorder, boxShadow: "sm" }}
                >
                  <Flex
                    direction={{ base: "column", md: "row" }}
                    justify="space-between"
                    align={{ base: "stretch", md: "center" }}
                    gap={{ base: 3, md: 4 }}
                  >
                    {/* Left: Icon & Info */}
                    <HStack spacing={{ base: 3, md: 3.5 }} flex={1} minW={0} align="center">
                      <Flex
                        w={{ base: "40px", md: "44px" }}
                        h={{ base: "40px", md: "44px" }}
                        flexShrink={0}
                        borderRadius="xl"
                        bg={isActive ? activeIconBg : inactiveIconBg}
                        color={isActive ? activeIconColor : inactiveIconColor}
                        align="center"
                        justify="center"
                      >
                        <Icon as={FiClipboard} boxSize={{ base: 4, md: 5 }} />
                      </Flex>

                      <Box minW={0} flex={1}>
                        <Text
                          fontSize={{ base: "sm", md: "md" }}
                          fontWeight="500"
                          color={headingColor}
                          noOfLines={1}
                        >
                          {quiz.title}
                        </Text>

                        <HStack
                          spacing={{ base: 2.5, md: 3.5 }}
                          mt={1}
                          flexWrap="wrap"
                          rowGap={1}
                        >
                          <HStack spacing={1}>
                            <Icon as={FiGlobe} color={subColor} boxSize={3} />
                            <Text fontSize="xs" fontWeight="400" color={subColor}>
                              {formatVisibility(quiz.visibility)}
                            </Text>
                          </HStack>
                          <HStack spacing={1}>
                            <Icon as={FiClock} color={subColor} boxSize={3} />
                            <Text fontSize="xs" fontWeight="400" color={subColor}>
                              {formatDate(quiz.createdAt)}
                            </Text>
                          </HStack>
                          <Badge
                            colorScheme={isActive ? "brand" : "gray"}
                            variant="subtle"
                            borderRadius="md"
                            px={2}
                            py={0.5}
                            fontSize="11px"
                            fontWeight="500"
                            textTransform="none"
                          >
                            {quiz.questionCount || 0}{" "}
                            {quiz.questionCount === 1 ? "question" : "questions"}
                          </Badge>
                        </HStack>
                      </Box>
                    </HStack>

                    {/* Mobile divider between info and actions */}
                    <Divider display={{ base: "block", md: "none" }} borderColor={softBorder} />

                    {/* Right: Actions */}
                    <Flex
                      align="center"
                      justify={{ base: "space-between", md: "flex-end" }}
                      gap={{ base: 2, md: 3 }}
                      flexShrink={0}
                    >
                      <Tooltip
                        label={isActive ? "Quiz is live" : "Quiz is disabled"}
                        placement="top"
                        hasArrow
                      >
                        <HStack
                          bg={isActive ? livePillBg : offPillBg}
                          px={2.5}
                          py={1}
                          borderRadius="lg"
                          borderWidth="1px"
                          borderColor={isActive ? livePillBorder : borderColor}
                          spacing={2}
                        >
                          <Switch
                            size="sm"
                            colorScheme="green"
                            isChecked={isActive}
                            onChange={(e) =>
                              triggerToggleStatus(quiz, e.target.checked)
                            }
                          />
                          <Text
                            fontSize="xs"
                            fontWeight="500"
                            color={isActive ? livePillColor : subColor}
                            minW="24px"
                          >
                            {isActive ? "Live" : "Off"}
                          </Text>
                        </HStack>
                      </Tooltip>

                      <Divider
                        orientation="vertical"
                        h="24px"
                        display={{ base: "none", md: "block" }}
                        borderColor={borderColor}
                      />

                      <HStack spacing={1.5}>
                        <Button
                          leftIcon={<Icon as={FiEdit2} boxSize={3.5} />}
                          size="sm"
                          h="32px"
                          variant="ghost"
                          colorScheme="brand"
                          borderRadius="lg"
                          px={3}
                          fontSize="xs"
                          fontWeight="500"
                          onClick={() =>
                            router.push(`/dashboard/quiz/edit?id=${quiz._id}`)
                          }
                          _hover={{ bg: editHoverBg }}
                        >
                          Edit
                        </Button>
                        <Tooltip label="Delete quiz" hasArrow>
                          <IconButton
                            aria-label="Delete quiz"
                            icon={<Icon as={FiTrash2} boxSize={3.5} />}
                            size="sm"
                            h="32px"
                            w="32px"
                            colorScheme="red"
                            variant="ghost"
                            borderRadius="lg"
                            _hover={{ bg: deleteHoverBg }}
                            onClick={() => triggerDelete(quiz._id)}
                          />
                        </Tooltip>
                      </HStack>
                    </Flex>
                  </Flex>
                </Box>
              );
            })}
          </Stack>
        )}
      </Stack>

      {/* Delete Confirmation Modal */}
      <AlertDialog
        isOpen={isDeleteOpen}
        leastDestructiveRef={deleteCancelRef}
        onClose={onDeleteClose}
        isCentered
      >
        <AlertDialogOverlay backdropFilter="blur(3px)">
          <AlertDialogContent
            bg={cardBg}
            borderRadius="2xl"
            borderWidth="1px"
            borderColor={borderColor}
            mx={4}
          >
            <AlertDialogHeader fontSize="md" fontWeight="600" color={headingColor}>
              Delete quiz
            </AlertDialogHeader>
            <AlertDialogBody fontSize="sm" color={subColor}>
              This will permanently delete the quiz and all of its associated questions. This action cannot be undone.
            </AlertDialogBody>
            <AlertDialogFooter gap={2}>
              <Button
                ref={deleteCancelRef}
                onClick={onDeleteClose}
                variant="ghost"
                size="sm"
                borderRadius="xl"
                fontWeight="500"
              >
                Cancel
              </Button>
              <Button
                colorScheme="red"
                size="sm"
                onClick={handleDeleteQuiz}
                borderRadius="xl"
                fontWeight="500"
              >
                Delete quiz
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>

      {/* Status Toggle Confirmation Modal */}
      <AlertDialog
        isOpen={isStatusOpen}
        leastDestructiveRef={statusCancelRef}
        onClose={onStatusClose}
        isCentered
      >
        <AlertDialogOverlay backdropFilter="blur(3px)">
          <AlertDialogContent
            bg={cardBg}
            borderRadius="2xl"
            borderWidth="1px"
            borderColor={borderColor}
            mx={4}
          >
            <AlertDialogHeader fontSize="md" fontWeight="600" color={headingColor}>
              {targetStatus ? "Activate quiz" : "Deactivate quiz"}
            </AlertDialogHeader>
            <AlertDialogBody fontSize="sm" color={subColor}>
              {targetStatus
                ? "This quiz will become live and available for learners to take."
                : "Learners will no longer be able to take this quiz while it is deactivated."}
            </AlertDialogBody>
            <AlertDialogFooter gap={2}>
              <Button
                ref={statusCancelRef}
                onClick={onStatusClose}
                variant="ghost"
                size="sm"
                borderRadius="xl"
                fontWeight="500"
              >
                Cancel
              </Button>
              <Button
                colorScheme={targetStatus ? "green" : "orange"}
                size="sm"
                onClick={handleConfirmToggleActive}
                borderRadius="xl"
                fontWeight="500"
              >
                {targetStatus ? "Activate" : "Deactivate"}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Box>
  );
}
