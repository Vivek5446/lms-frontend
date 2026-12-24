"use client";

import {
  Badge,
  Box,
  Button,
  Collapse,
  Divider,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  HStack,
  Icon,
  IconButton,
  Input,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Select,
  SimpleGrid,
  Stack,
  Switch,
  Text,
  Textarea,
  Tooltip,
  useColorModeValue,
  useToast,
  VStack,
} from "@chakra-ui/react";
import axios from "axios";
import { useState } from "react";
import {
  FaArrowDown,
  FaArrowUp,
  FaChevronDown,
  FaChevronUp,
  FaClipboardList,
  FaEdit,
  FaLink,
  FaPlus,
  FaTrash,
} from "react-icons/fa";
import { FiArrowLeft, FiGrid, FiImage, FiList, FiStar, FiVideo } from "react-icons/fi";

export default function QuestionBuilder({
  quizId,
  initialQuestions = [],
  quizTitle = "",
  quizDescription = "",
}: {
  quizId: string;
  initialQuestions?: any[];
  themeColor?: string;
  quizTitle?: string;
  quizDescription?: string;
}) {
  const toast = useToast();
  const [questions, setQuestions] = useState<any[]>(initialQuestions);
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);
  const [isSavingQuestion, setIsSavingQuestion] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);

  // Form State
  const [questionText, setQuestionText] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [questionType, setQuestionType] = useState("choice");
  const [isRequired, setIsRequired] = useState(true);
  const [isMultipleChoice, setIsMultipleChoice] = useState(false);
  const [ratingConfig, setRatingConfig] = useState({ levels: 5, symbol: "Star" });

  const [points, setPoints] = useState(1);
  const [options, setOptions] = useState([
    { answer: "", correct: false, sequenceOrder: 1, description: "", matrixMatchId: "" },
    { answer: "", correct: false, sequenceOrder: 2, description: "", matrixMatchId: "" },
  ]);
  const [matrixColumns, setMatrixColumns] = useState([
    { text: "Column 1" },
    { text: "Column 2" },
  ]);

  // Advanced Features State
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [difficultyLevel, setDifficultyLevel] = useState("Medium");
  const [negativePoints, setNegativePoints] = useState(0);
  const [allowPartialCredit, setAllowPartialCredit] = useState(false);
  const [explanation, setExplanation] = useState("");

  // Theme-aware tokens (all top-level)
  const cardBg = useColorModeValue("white", "gray.800");
  const softBg = useColorModeValue("gray.50", "whiteAlpha.50");
  const inputBg = useColorModeValue("white", "gray.900");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const headingColor = useColorModeValue("gray.800", "gray.100");
  const secondaryTextColor = useColorModeValue("gray.500", "gray.400");
  const backBg = useColorModeValue("gray.100", "whiteAlpha.100");
  const backHoverBg = useColorModeValue("gray.200", "whiteAlpha.200");
  const hoverCardBg = useColorModeValue("gray.50", "whiteAlpha.50");
  const hoverCardBorder = useColorModeValue("brand.300", "brand.400");
  const infoBoxBg = useColorModeValue("brand.50", "whiteAlpha.100");
  const infoBoxText = useColorModeValue("brand.700", "brand.200");
  const advancedHoverBg = useColorModeValue("brand.100", "whiteAlpha.200");
  const deleteHoverBg = useColorModeValue("red.50", "rgba(239, 68, 68, 0.14)");

  const handleDeleteQuestion = async (qId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!confirm("Are you sure you want to permanently delete this question?")) return;
    try {
      await axios.delete(`/quiz/${quizId}/questions/${qId}`);
      setQuestions(questions.filter((q) => q._id !== qId));
      toast({ title: "Question deleted", status: "success", duration: 2000 });
    } catch {
      toast({ title: "Failed to delete question", status: "error" });
    }
  };

  // Option Handlers
  const handleAddOption = () => {
    setOptions([
      ...options,
      {
        answer: "",
        correct: false,
        sequenceOrder: options.length + 1,
        description: "",
        matrixMatchId: "",
      },
    ]);
  };

  const handleOptionChange = (index: number, field: string, value: any) => {
    const newOptions = [...options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setOptions(newOptions);
  };

  const handleRemoveOption = (index: number) => {
    const newOptions = [...options];
    newOptions.splice(index, 1);
    newOptions.forEach((opt, idx) => (opt.sequenceOrder = idx + 1));
    setOptions(newOptions);
  };

  const handleMoveOption = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === options.length - 1) return;

    const newOptions = [...options];
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    const temp = newOptions[index];
    newOptions[index] = newOptions[swapIndex];
    newOptions[swapIndex] = temp;

    newOptions.forEach((opt, idx) => (opt.sequenceOrder = idx + 1));
    setOptions(newOptions);
  };

  const handleEditQuestion = (q: any) => {
    setEditingQuestionId(q._id);
    setQuestionText(q.question);
    setSubtitle(q.subtitle || "");
    setQuestionType(q.questionType || "choice");
    setIsRequired(q.isRequired ?? true);
    setIsMultipleChoice(q.isMultipleChoice || false);
    setRatingConfig(q.ratingConfig || { levels: 5, symbol: "Star" });
    setPoints(q.points || 1);
    setOptions(
      q.answers?.length > 0
        ? q.answers
        : [{ answer: "", correct: false, sequenceOrder: 1, description: "", matrixMatchId: "" }]
    );
    setMatrixColumns(
      q.matrixColumns?.length > 0
        ? q.matrixColumns
        : [{ text: "Column 1" }, { text: "Column 2" }]
    );

    setDifficultyLevel(q.difficultyLevel || "Medium");
    setNegativePoints(q.negativePoints || 0);
    setAllowPartialCredit(q.allowPartialCredit || false);
    setExplanation(q.explanation || "");

    setIsAddingQuestion(true);
    setShowAdvanced(
      Boolean(
        q.explanation ||
          q.negativePoints > 0 ||
          q.allowPartialCredit ||
          (q.difficultyLevel && q.difficultyLevel !== "Medium") ||
          (q.points && q.points !== 1)
      )
    );
  };

  const resetQuestionForm = () => {
    setQuestionText("");
    setSubtitle("");
    setQuestionType("choice");
    setIsRequired(true);
    setIsMultipleChoice(false);
    setRatingConfig({ levels: 5, symbol: "Star" });
    setPoints(1);
    setOptions([
      { answer: "", correct: false, sequenceOrder: 1, description: "", matrixMatchId: "" },
      { answer: "", correct: false, sequenceOrder: 2, description: "", matrixMatchId: "" },
    ]);
    setMatrixColumns([{ text: "Column 1" }, { text: "Column 2" }]);

    setDifficultyLevel("Medium");
    setNegativePoints(0);
    setAllowPartialCredit(false);
    setExplanation("");
    setShowAdvanced(false);

    setIsAddingQuestion(false);
    setEditingQuestionId(null);
  };

  const handleSaveQuestion = async () => {
    if (!questionText.trim()) {
      toast({ title: "Question prompt is required.", status: "warning" });
      return;
    }

    setIsSavingQuestion(true);
    try {
      const payload = {
        question: questionText,
        subtitle,
        questionType,
        isRequired,
        isMultipleChoice,
        ratingConfig,
        points,
        answers: options,
        matrixColumns,
        difficultyLevel,
        negativePoints,
        allowPartialCredit,
        explanation,
      };

      if (editingQuestionId) {
        const response = await axios.put(
          `/quiz/${quizId}/questions/${editingQuestionId}`,
          payload
        );
        setQuestions(
          questions.map((q) => (q._id === editingQuestionId ? response.data.data : q))
        );
        toast({ title: "Question updated", status: "success", duration: 2000 });
      } else {
        const response = await axios.post(`/quiz/${quizId}/questions`, payload);
        setQuestions([...questions, response.data.data]);
        toast({ title: "Question created", status: "success", duration: 2000 });
      }

      resetQuestionForm();
    } catch {
      toast({ title: "Failed to save question", status: "error" });
    } finally {
      setIsSavingQuestion(false);
    }
  };

  const formatTypeLabel = (type?: string) => {
    const map: Record<string, string> = {
      choice: "Choice",
      text_input: "Text",
      text: "Text",
      rating: "Rating",
      date: "Date",
      fill_in_blanks: "Fill in blanks",
      matching: "Matching",
      matrix: "Matrix",
      sequence: "Sequence",
      image: "Image",
      video: "Video",
    };
    return map[type || "choice"] || "Choice";
  };

  return (
    <Box minW={0}>
      {/* Title Card */}
      <Box
        bg={cardBg}
        borderRadius={{ base: "xl", md: "2xl" }}
        boxShadow="xs"
        mb={{ base: 3, md: 5 }}
        overflow="hidden"
        borderWidth="1px"
        borderColor={borderColor}
      >
        <Box h="4px" w="full" bg="brand.500" />
        <Box px={{ base: 3.5, md: 5 }} py={{ base: 3, md: 4 }}>
          <HStack align="center" spacing={3}>
            {isAddingQuestion && (
              <IconButton
                aria-label="Back to questions"
                icon={<FiArrowLeft size={16} />}
                variant="ghost"
                color={secondaryTextColor}
                bg={backBg}
                onClick={resetQuestionForm}
                size="sm"
                w="32px"
                h="32px"
                borderRadius="lg"
                _hover={{ bg: backHoverBg, color: headingColor }}
                flexShrink={0}
              />
            )}
            <Box minW={0} flex={1}>
              <Flex align="center" justify="space-between" gap={2}>
                <Heading
                  fontSize={{ base: "sm", md: "md" }}
                  color={headingColor}
                  fontWeight="600"
                  noOfLines={1}
                >
                  {quizTitle || "Untitled quiz"}
                </Heading>
                <Badge
                  colorScheme="brand"
                  variant="subtle"
                  borderRadius="full"
                  px={2.5}
                  py={0.5}
                  fontSize="11px"
                  fontWeight="500"
                  textTransform="none"
                  flexShrink={0}
                >
                  {questions.length} {questions.length === 1 ? "question" : "questions"}
                </Badge>
              </Flex>
              {quizDescription && (
                <Text color={secondaryTextColor} fontSize="xs" mt={0.5} noOfLines={2}>
                  {quizDescription}
                </Text>
              )}
            </Box>
          </HStack>
        </Box>
      </Box>

      {/* Saved Questions List */}
      {questions.length > 0 && !isAddingQuestion && (
        <Stack spacing={{ base: 2.5, md: 3 }} mb={{ base: 4, md: 6 }}>
          {questions.map((q, idx) => (
            <Box
              key={q._id || idx}
              p={{ base: 3.5, md: 5 }}
              bg={cardBg}
              borderWidth="1px"
              borderColor={borderColor}
              borderRadius={{ base: "xl", md: "2xl" }}
              boxShadow="xs"
              cursor="pointer"
              transition="border-color 0.2s, background 0.2s"
              _hover={{ bg: hoverCardBg, borderColor: hoverCardBorder }}
              onClick={() => handleEditQuestion(q)}
            >
              <Flex justify="space-between" align="flex-start" gap={3}>
                <HStack align="flex-start" spacing={3} flex={1} minW={0}>
                  <Flex
                    w="26px"
                    h="26px"
                    borderRadius="lg"
                    bg={infoBoxBg}
                    color={infoBoxText}
                    align="center"
                    justify="center"
                    fontSize="xs"
                    fontWeight="600"
                    flexShrink={0}
                    mt={0.5}
                  >
                    {idx + 1}
                  </Flex>

                  <Box flex="1" minW={0}>
                    <Text
                      fontWeight="500"
                      fontSize={{ base: "sm", md: "md" }}
                      color={headingColor}
                      mb={1}
                    >
                      {q.question}
                    </Text>
                    {q.subtitle && (
                      <Text fontSize="xs" color={secondaryTextColor} mb={2.5}>
                        {q.subtitle}
                      </Text>
                    )}

                    <HStack spacing={2} mb={q.answers?.length ? 2.5 : 0} flexWrap="wrap">
                      <Badge
                        colorScheme="brand"
                        variant="subtle"
                        borderRadius="md"
                        px={2}
                        fontSize="10px"
                        fontWeight="500"
                        textTransform="none"
                      >
                        {formatTypeLabel(q.questionType)}
                      </Badge>
                      {q.isRequired && (
                        <Badge
                          colorScheme="gray"
                          variant="subtle"
                          borderRadius="md"
                          px={2}
                          fontSize="10px"
                          fontWeight="500"
                          textTransform="none"
                        >
                          Required
                        </Badge>
                      )}
                    </HStack>

                    {/* Read-only preview of options */}
                    {q.answers?.length > 0 && (
                      <VStack align="start" spacing={1.5} mt={2}>
                        {q.answers.map((ans: any, aIdx: number) => (
                          <HStack key={aIdx} spacing={2.5}>
                            {(q.questionType === "choice" ||
                              q.questionType === "text" ||
                              !q.questionType) && (
                              <Box
                                w="14px"
                                h="14px"
                                borderRadius={q.isMultipleChoice ? "sm" : "full"}
                                borderWidth="1.5px"
                                borderColor={ans.correct ? "green.500" : secondaryTextColor}
                                bg={ans.correct ? "green.500" : "transparent"}
                                flexShrink={0}
                              />
                            )}
                            <Text fontSize="xs" color={secondaryTextColor}>
                              {ans.answer}
                            </Text>
                          </HStack>
                        ))}
                      </VStack>
                    )}
                  </Box>
                </HStack>

                <Tooltip label="Delete question" hasArrow>
                  <IconButton
                    aria-label="Delete question"
                    icon={<Icon as={FaTrash} boxSize={3} />}
                    size="xs"
                    variant="ghost"
                    colorScheme="red"
                    borderRadius="lg"
                    _hover={{ bg: deleteHoverBg }}
                    onClick={(e) => handleDeleteQuestion(q._id, e)}
                    flexShrink={0}
                  />
                </Tooltip>
              </Flex>
            </Box>
          ))}
        </Stack>
      )}

      {/* Add Question Toolbar */}
      {!isAddingQuestion ? (
        <Flex mt={{ base: 4, md: 6 }} mb={{ base: 6, md: 8 }} justify="center">
          <Flex
            bg={cardBg}
            p={{ base: 2, md: 1.5 }}
            borderRadius={{ base: "xl", md: "full" }}
            boxShadow="sm"
            borderWidth="1px"
            borderColor={borderColor}
            alignItems="center"
            justify="center"
            flexWrap="wrap"
            gap={1}
            w={{ base: "full", md: "auto" }}
          >
            <Button
              size="sm"
              borderRadius="full"
              leftIcon={<Icon as={FaPlus} boxSize={3} />}
              variant="ghost"
              colorScheme="brand"
              fontWeight="500"
              fontSize="xs"
              onClick={() => {
                resetQuestionForm();
                setQuestionType("choice");
                setIsAddingQuestion(true);
              }}
            >
              Choice
            </Button>
            <Button
              size="sm"
              borderRadius="full"
              leftIcon={<Icon as={FaEdit} boxSize={3} />}
              variant="ghost"
              colorScheme="brand"
              fontWeight="500"
              fontSize="xs"
              onClick={() => {
                resetQuestionForm();
                setQuestionType("text_input");
                setIsAddingQuestion(true);
              }}
            >
              Text
            </Button>
            <Button
              size="sm"
              borderRadius="full"
              leftIcon={<Icon as={FiStar} boxSize={3.5} />}
              variant="ghost"
              colorScheme="brand"
              fontWeight="500"
              fontSize="xs"
              onClick={() => {
                resetQuestionForm();
                setQuestionType("rating");
                setIsAddingQuestion(true);
              }}
            >
              Rating
            </Button>
            <Button
              size="sm"
              borderRadius="full"
              leftIcon={<Icon as={FaClipboardList} boxSize={3} />}
              variant="ghost"
              colorScheme="brand"
              fontWeight="500"
              fontSize="xs"
              onClick={() => {
                resetQuestionForm();
                setQuestionType("date");
                setIsAddingQuestion(true);
              }}
            >
              Date
            </Button>

            <Box
              w="1px"
              h="18px"
              bg={borderColor}
              mx={1}
              display={{ base: "none", sm: "block" }}
            />

            <Menu placement="bottom-end">
              <MenuButton
                as={Button}
                size="sm"
                borderRadius="full"
                rightIcon={<FaChevronDown size={10} />}
                variant="ghost"
                colorScheme="gray"
                fontWeight="500"
                fontSize="xs"
              >
                More
              </MenuButton>
              <MenuList shadow="lg" rounded="xl" borderColor={borderColor} py={1.5} minW="180px">
                <MenuItem
                  fontSize="sm"
                  icon={<FiList />}
                  onClick={() => {
                    resetQuestionForm();
                    setQuestionType("fill_in_blanks");
                    setIsAddingQuestion(true);
                  }}
                >
                  Fill in the blanks
                </MenuItem>
                <MenuItem
                  fontSize="sm"
                  icon={<FaLink />}
                  onClick={() => {
                    resetQuestionForm();
                    setQuestionType("matching");
                    setIsAddingQuestion(true);
                  }}
                >
                  Matching
                </MenuItem>
                <MenuItem
                  fontSize="sm"
                  icon={<FiGrid />}
                  onClick={() => {
                    resetQuestionForm();
                    setQuestionType("matrix");
                    setIsAddingQuestion(true);
                  }}
                >
                  Matrix
                </MenuItem>
                <MenuItem
                  fontSize="sm"
                  icon={<FaArrowUp />}
                  onClick={() => {
                    resetQuestionForm();
                    setQuestionType("sequence");
                    setIsAddingQuestion(true);
                  }}
                >
                  Sequence
                </MenuItem>
                <MenuItem
                  fontSize="sm"
                  icon={<FiImage />}
                  onClick={() => {
                    resetQuestionForm();
                    setQuestionType("image");
                    setIsAddingQuestion(true);
                  }}
                >
                  Image upload
                </MenuItem>
                <MenuItem
                  fontSize="sm"
                  icon={<FiVideo />}
                  onClick={() => {
                    resetQuestionForm();
                    setQuestionType("video");
                    setIsAddingQuestion(true);
                  }}
                >
                  Video response
                </MenuItem>
              </MenuList>
            </Menu>
          </Flex>
        </Flex>
      ) : (
        /* Edit / Add Question Form */
        <Box
          bg={cardBg}
          borderRadius={{ base: "xl", md: "2xl" }}
          p={{ base: 3.5, md: 6 }}
          boxShadow="xs"
          mt={3}
          mb={6}
          borderWidth="1px"
          borderColor={borderColor}
          borderLeftWidth="4px"
          borderLeftColor="brand.500"
        >
          <VStack spacing={4} align="stretch">
            <FormControl isRequired>
              <Input
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Enter your question..."
                size="md"
                fontSize={{ base: "sm", md: "md" }}
                fontWeight="500"
                focusBorderColor="brand.500"
                bg={softBg}
                borderColor={borderColor}
                borderRadius="xl"
              />
            </FormControl>

            <FormControl>
              <Input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Subtitle or hint (optional)"
                size="sm"
                color={secondaryTextColor}
                focusBorderColor="brand.400"
                borderColor={borderColor}
                borderRadius="xl"
              />
            </FormControl>

            {/* Dynamic Options Section based on Type */}
            <Box mt={1}>
              {questionType === "text_input" && (
                <Box>
                  <Textarea
                    placeholder="Learners will type their answer here..."
                    isDisabled
                    rows={2}
                    bg={softBg}
                    borderRadius="xl"
                    mb={3}
                    fontSize="sm"
                  />
                  <Box
                    p={{ base: 3, md: 4 }}
                    bg={softBg}
                    borderRadius="xl"
                    borderWidth="1px"
                    borderColor={borderColor}
                  >
                    <FormLabel color={headingColor} fontWeight="500" fontSize="xs" mb={1}>
                      Accepted answers for auto-grading
                    </FormLabel>
                    <Text fontSize="xs" color={secondaryTextColor} mb={3}>
                      Leave empty if this question should be graded manually.
                    </Text>
                    <VStack align="stretch" spacing={2}>
                      {options.map((opt, idx) => (
                        <HStack key={`txt-ans-${idx}`}>
                          <Input
                            placeholder="Enter an accepted answer"
                            value={opt.answer}
                            onChange={(e) => {
                              const newOptions = [...options];
                              newOptions[idx].answer = e.target.value;
                              newOptions[idx].correct = true;
                              setOptions(newOptions);
                            }}
                            size="sm"
                            borderRadius="lg"
                            bg={inputBg}
                            focusBorderColor="brand.500"
                          />
                          <IconButton
                            aria-label="Remove answer"
                            icon={<FaTrash size={12} />}
                            size="sm"
                            variant="ghost"
                            colorScheme="red"
                            onClick={() => {
                              const newOptions = [...options];
                              newOptions.splice(idx, 1);
                              setOptions(newOptions);
                            }}
                          />
                        </HStack>
                      ))}
                      <Button
                        size="xs"
                        colorScheme="brand"
                        variant="ghost"
                        fontWeight="500"
                        onClick={() =>
                          setOptions([
                            ...options,
                            {
                              answer: "",
                              correct: true,
                              sequenceOrder: options.length + 1,
                              description: "",
                              matrixMatchId: "",
                            },
                          ])
                        }
                        alignSelf="flex-start"
                      >
                        + Add accepted answer
                      </Button>
                    </VStack>
                  </Box>
                </Box>
              )}

              {questionType === "rating" && (
                <SimpleGrid
                  columns={{ base: 1, sm: 2 }}
                  gap={4}
                  p={{ base: 3.5, md: 4 }}
                  bg={softBg}
                  borderRadius="xl"
                  borderWidth="1px"
                  borderColor={borderColor}
                >
                  <FormControl>
                    <FormLabel fontSize="xs" fontWeight="500" color={headingColor}>
                      Levels
                    </FormLabel>
                    <Select
                      size="sm"
                      borderRadius="lg"
                      bg={inputBg}
                      value={ratingConfig.levels}
                      onChange={(e) =>
                        setRatingConfig({ ...ratingConfig, levels: Number(e.target.value) })
                      }
                    >
                      {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </Select>
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize="xs" fontWeight="500" color={headingColor}>
                      Symbol
                    </FormLabel>
                    <Select
                      size="sm"
                      borderRadius="lg"
                      bg={inputBg}
                      value={ratingConfig.symbol}
                      onChange={(e) =>
                        setRatingConfig({ ...ratingConfig, symbol: e.target.value })
                      }
                    >
                      <option value="Star">Star</option>
                      <option value="Number">Number (1, 2, 3)</option>
                    </Select>
                  </FormControl>
                </SimpleGrid>
              )}

              {questionType === "date" && (
                <Box>
                  <Input
                    type="date"
                    isDisabled
                    bg={softBg}
                    borderRadius="xl"
                    maxW={{ base: "full", sm: "280px" }}
                    mb={3}
                    size="sm"
                  />
                  <Box
                    p={{ base: 3, md: 4 }}
                    bg={softBg}
                    borderRadius="xl"
                    borderWidth="1px"
                    borderColor={borderColor}
                  >
                    <FormLabel color={headingColor} fontWeight="500" fontSize="xs" mb={1}>
                      Correct date for auto-grading (optional)
                    </FormLabel>
                    <Text fontSize="xs" color={secondaryTextColor} mb={3}>
                      Leave empty for manual grading.
                    </Text>
                    <Input
                      type="date"
                      maxW={{ base: "full", sm: "280px" }}
                      value={options.length > 0 ? options[0].answer : ""}
                      onChange={(e) => {
                        const newOptions = [...options];
                        if (newOptions.length === 0) {
                          newOptions.push({
                            answer: e.target.value,
                            correct: true,
                            sequenceOrder: 1,
                            description: "",
                            matrixMatchId: "",
                          });
                        } else {
                          newOptions[0].answer = e.target.value;
                          newOptions[0].correct = true;
                        }
                        setOptions(newOptions);
                      }}
                      size="sm"
                      borderRadius="lg"
                      bg={inputBg}
                      focusBorderColor="brand.500"
                    />
                  </Box>
                </Box>
              )}

              {questionType === "fill_in_blanks" && (
                <Box
                  bg={infoBoxBg}
                  p={3.5}
                  borderRadius="xl"
                  borderLeftWidth="3px"
                  borderLeftColor="brand.500"
                >
                  <Text fontSize="xs" color={infoBoxText} lineHeight="1.5">
                    <strong>Tip:</strong> Type your sentence in the Question box above and wrap
                    blank words in brackets, e.g. <em>The capital of France is [Paris]</em>.
                  </Text>
                </Box>
              )}

              {(questionType === "image" || questionType === "video") && (
                <Box
                  bg={infoBoxBg}
                  p={3.5}
                  borderRadius="xl"
                  borderLeftWidth="3px"
                  borderLeftColor="brand.500"
                >
                  <Text fontSize="xs" color={infoBoxText} lineHeight="1.5">
                    Write your prompt above. Learners will see an upload control to submit their{" "}
                    {questionType} response.
                  </Text>
                </Box>
              )}

              {(questionType === "choice" ||
                questionType === "text" ||
                questionType === "sequence" ||
                questionType === "matching" ||
                questionType === "matrix") && (
                <Box>
                  {questionType === "matrix" && (
                    <Box mb={5}>
                      <FormLabel color={headingColor} fontSize="xs" fontWeight="500">
                        Columns (Options)
                      </FormLabel>
                      <VStack align="stretch" spacing={2}>
                        {matrixColumns.map((col, idx) => (
                          <HStack key={`col-${idx}`}>
                            <Input
                              value={col.text}
                              onChange={(e) => {
                                const newCols = [...matrixColumns];
                                newCols[idx].text = e.target.value;
                                setMatrixColumns(newCols);
                              }}
                              placeholder={`Column ${idx + 1} (e.g. Strongly agree)`}
                              size="sm"
                              borderRadius="lg"
                              focusBorderColor="brand.500"
                            />
                            <IconButton
                              aria-label="Remove column"
                              icon={<FaTrash size={12} />}
                              size="sm"
                              variant="ghost"
                              colorScheme="red"
                              onClick={() => {
                                const newCols = [...matrixColumns];
                                newCols.splice(idx, 1);
                                setMatrixColumns(newCols);
                              }}
                            />
                          </HStack>
                        ))}
                        <Button
                          size="xs"
                          leftIcon={<FaPlus />}
                          variant="ghost"
                          colorScheme="brand"
                          fontWeight="500"
                          alignSelf="flex-start"
                          onClick={() =>
                            setMatrixColumns([
                              ...matrixColumns,
                              { text: `Column ${matrixColumns.length + 1}` },
                            ])
                          }
                        >
                          Add column
                        </Button>
                      </VStack>
                      <FormLabel color={headingColor} fontSize="xs" fontWeight="500" mt={4}>
                        Rows (Statements)
                      </FormLabel>
                    </Box>
                  )}

                  <VStack spacing={2.5} align="stretch">
                    {options.map((opt, idx) => (
                      <Flex
                        key={idx}
                        w="100%"
                        direction={{ base: "column", sm: "row" }}
                        align={{ base: "stretch", sm: "center" }}
                        justify="space-between"
                        gap={{ base: 2, sm: 3 }}
                        bg={softBg}
                        p={{ base: 2.5, md: 3 }}
                        borderRadius="xl"
                        borderWidth="1px"
                        borderColor={
                          opt.correct && questionType === "choice" ? "green.300" : borderColor
                        }
                      >
                        <HStack flex={1} minW={0} spacing={2.5}>
                          {questionType === "sequence" ? (
                            <Badge
                              colorScheme="brand"
                              variant="subtle"
                              px={2}
                              py={0.5}
                              borderRadius="md"
                              fontSize="xs"
                              fontWeight="500"
                              flexShrink={0}
                            >
                              Step {opt.sequenceOrder}
                            </Badge>
                          ) : (
                            <Badge
                              colorScheme="gray"
                              px={2}
                              py={0.5}
                              borderRadius="md"
                              fontSize="xs"
                              fontWeight="500"
                              flexShrink={0}
                            >
                              {String.fromCharCode(65 + idx)}
                            </Badge>
                          )}

                          <Input
                            placeholder={
                              questionType === "matching"
                                ? `Prompt ${idx + 1}`
                                : questionType === "matrix"
                                  ? `Row ${idx + 1}`
                                  : `Option ${idx + 1}`
                            }
                            value={opt.answer}
                            onChange={(e) => handleOptionChange(idx, "answer", e.target.value)}
                            variant="unstyled"
                            fontSize="sm"
                            fontWeight="400"
                            flex={1}
                            minW={0}
                          />
                        </HStack>

                        {questionType === "matching" && (
                          <HStack flex={1} minW={0} spacing={2}>
                            <Icon as={FaLink} color="brand.500" boxSize={3} flexShrink={0} />
                            <Input
                              placeholder={`Match ${idx + 1}`}
                              value={opt.matrixMatchId}
                              onChange={(e) =>
                                handleOptionChange(idx, "matrixMatchId", e.target.value)
                              }
                              size="sm"
                              bg={inputBg}
                              borderRadius="lg"
                              fontSize="sm"
                              focusBorderColor="brand.500"
                            />
                          </HStack>
                        )}

                        <HStack
                          justify={{ base: "space-between", sm: "flex-end" }}
                          spacing={2}
                          flexShrink={0}
                        >
                          {(questionType === "choice" ||
                            questionType === "text") && (
                            <HStack spacing={2}>
                              <Text
                                fontSize="xs"
                                fontWeight="500"
                                color={opt.correct ? "green.600" : secondaryTextColor}
                              >
                                {opt.correct ? "Correct" : "Mark correct"}
                              </Text>
                              <Switch
                                size="sm"
                                colorScheme="green"
                                isChecked={opt.correct}
                                onChange={(e) =>
                                  handleOptionChange(idx, "correct", e.target.checked)
                                }
                              />
                            </HStack>
                          )}

                          {questionType === "sequence" && (
                            <HStack spacing={1}>
                              <IconButton
                                aria-label="Move up"
                                icon={<FaArrowUp size={11} />}
                                size="xs"
                                variant="ghost"
                                onClick={() => handleMoveOption(idx, "up")}
                                isDisabled={idx === 0}
                              />
                              <IconButton
                                aria-label="Move down"
                                icon={<FaArrowDown size={11} />}
                                size="xs"
                                variant="ghost"
                                onClick={() => handleMoveOption(idx, "down")}
                                isDisabled={idx === options.length - 1}
                              />
                            </HStack>
                          )}

                          <IconButton
                            aria-label="Remove option"
                            icon={<FaTrash size={12} />}
                            colorScheme="red"
                            variant="ghost"
                            size="xs"
                            _hover={{ bg: deleteHoverBg }}
                            onClick={() => handleRemoveOption(idx)}
                          />
                        </HStack>
                      </Flex>
                    ))}

                    <Button
                      w="full"
                      size="sm"
                      leftIcon={<FaPlus size={11} />}
                      variant="outline"
                      borderStyle="dashed"
                      colorScheme="brand"
                      borderRadius="xl"
                      fontWeight="500"
                      mt={1}
                      onClick={handleAddOption}
                    >
                      {questionType === "matching"
                        ? "Add pair"
                        : questionType === "matrix"
                          ? "Add row"
                          : questionType === "sequence"
                            ? "Add step"
                            : "Add option"}
                    </Button>
                  </VStack>
                </Box>
              )}
            </Box>

            {/* Toggles (Required, Multiple) */}
            <Flex
              justify={{ base: "space-between", sm: "flex-end" }}
              flexWrap="wrap"
              gap={4}
              pt={2}
            >
              {(questionType === "choice" || questionType === "image") && (
                <FormControl display="flex" alignItems="center" w="auto">
                  <FormLabel
                    htmlFor="multiple-switch"
                    mb="0"
                    fontSize="xs"
                    fontWeight="500"
                    color={secondaryTextColor}
                    mr={2.5}
                  >
                    Multiple answers
                  </FormLabel>
                  <Switch
                    id="multiple-switch"
                    size="sm"
                    colorScheme="brand"
                    isChecked={isMultipleChoice}
                    onChange={(e) => setIsMultipleChoice(e.target.checked)}
                  />
                </FormControl>
              )}

              <FormControl display="flex" alignItems="center" w="auto">
                <FormLabel
                  htmlFor="required-switch"
                  mb="0"
                  fontSize="xs"
                  fontWeight="500"
                  color={secondaryTextColor}
                  mr={2.5}
                >
                  Required
                </FormLabel>
                <Switch
                  id="required-switch"
                  size="sm"
                  colorScheme="brand"
                  isChecked={isRequired}
                  onChange={(e) => setIsRequired(e.target.checked)}
                />
              </FormControl>
            </Flex>

            {/* Advanced Settings Toggle */}
            <Box w="full">
              <Button
                w="full"
                variant="ghost"
                colorScheme="brand"
                bg={infoBoxBg}
                rightIcon={showAdvanced ? <FaChevronUp /> : <FaChevronDown />}
                onClick={() => setShowAdvanced(!showAdvanced)}
                size="sm"
                borderRadius="xl"
                fontWeight="500"
                fontSize="xs"
                justifyContent="space-between"
                px={4}
                _hover={{ bg: advancedHoverBg }}
              >
                {showAdvanced
                  ? "Hide advanced scoring & explanation"
                  : "Advanced scoring & explanation"}
              </Button>
              <Collapse in={showAdvanced} animateOpacity>
                <Box
                  p={{ base: 3.5, md: 5 }}
                  mt={3}
                  borderWidth="1px"
                  borderColor={borderColor}
                  borderRadius="xl"
                  bg={softBg}
                >
                  <VStack spacing={4} align="stretch">
                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                      <FormControl>
                        <FormLabel color={headingColor} fontSize="xs" fontWeight="500">
                          Negative points (penalty)
                        </FormLabel>
                        <Input
                          type="number"
                          size="sm"
                          borderRadius="lg"
                          value={negativePoints}
                          onChange={(e) => setNegativePoints(Number(e.target.value))}
                          bg={inputBg}
                          focusBorderColor="brand.500"
                        />
                        <Text fontSize="xs" color={secondaryTextColor} mt={1}>
                          Points deducted for a wrong answer.
                        </Text>
                      </FormControl>
                      <FormControl display="flex" flexDirection="column" justifyContent="center">
                        <HStack justify="space-between" align="center">
                          <FormLabel color={headingColor} fontSize="xs" fontWeight="500" mb={0}>
                            Partial credit
                          </FormLabel>
                          <Switch
                            colorScheme="brand"
                            size="sm"
                            isChecked={allowPartialCredit}
                            onChange={(e) => setAllowPartialCredit(e.target.checked)}
                          />
                        </HStack>
                        <Text fontSize="xs" color={secondaryTextColor} mt={1}>
                          Award points for partially correct multi-select answers.
                        </Text>
                      </FormControl>
                    </SimpleGrid>

                    <Divider borderColor={borderColor} />

                    <FormControl>
                      <FormLabel color={headingColor} fontSize="xs" fontWeight="500">
                        Post-grading explanation
                      </FormLabel>
                      <Textarea
                        value={explanation}
                        onChange={(e) => setExplanation(e.target.value)}
                        placeholder="Explain why the answer is correct (shown after submission)."
                        rows={2}
                        size="sm"
                        borderRadius="xl"
                        bg={inputBg}
                        focusBorderColor="brand.500"
                      />
                    </FormControl>
                  </VStack>
                </Box>
              </Collapse>
            </Box>

            <Flex
              justify="flex-end"
              align="center"
              pt={4}
              mt={2}
              borderTopWidth="1px"
              borderColor={borderColor}
              gap={2}
            >
              <Button
                variant="ghost"
                size="sm"
                borderRadius="xl"
                fontWeight="500"
                onClick={resetQuestionForm}
                color={secondaryTextColor}
              >
                Cancel
              </Button>
              <Button
                colorScheme="brand"
                size="sm"
                h="36px"
                px={6}
                borderRadius="xl"
                fontWeight="500"
                onClick={handleSaveQuestion}
                isLoading={isSavingQuestion}
              >
                {editingQuestionId ? "Update question" : "Save question"}
              </Button>
            </Flex>
          </VStack>
        </Box>
      )}
    </Box>
  );
}
