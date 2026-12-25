"use client";

import {
  Badge,
  Box,
  Button,
  Collapse,
  Divider,
  Flex,
  Heading,
  HStack,
  Icon,
  IconButton,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  SimpleGrid,
  Stack,
  Text,
  Tooltip,
  useColorModeValue,
  useToast,
  VStack,
} from "@chakra-ui/react";
import CustomInput from "../../../component/config/component/customInput/CustomInput";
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
          borderRadius="2xl"
          boxShadow="sm"
          mt={3}
          mb={6}
          borderWidth="1px"
          borderColor={borderColor}
          overflow="hidden"
        >
          {/* Header */}
          <Box px={{ base: 4, md: 6 }} py={{ base: 3, md: 4 }} borderBottomWidth="1px" borderColor={borderColor}>
            <Text color={headingColor} fontSize={{ base: "md", md: "lg" }} fontWeight="600">
              {editingQuestionId ? "Edit question" : "New question"}
            </Text>
            <Text color={secondaryTextColor} fontSize="xs">
              Write the question, set up the answers, then save.
            </Text>
          </Box>

          <VStack spacing={6} align="stretch" p={{ base: 4, md: 6 }}>
            {/* Question */}
            <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={4}>
              <CustomInput
                type="text"
                name="question"
                label="Question"
                required
                value={questionText}
                onChange={(e: any) => setQuestionText(e.target.value)}
                placeholder="Enter your question..."
              />
              <CustomInput
                type="text"
                name="subtitle"
                label="Subtitle (optional)"
                value={subtitle}
                onChange={(e: any) => setSubtitle(e.target.value)}
                placeholder="Subtitle or hint"
              />
            </SimpleGrid>

            {/* Answers, based on type */}
            <Box>
              <Text color={headingColor} fontSize="sm" fontWeight="600" mb={3}>
                Answers
              </Text>

              {questionType === "text_input" && (
                <VStack align="stretch" spacing={3}>
                  <CustomInput
                    type="textarea"
                    name="textPreview"
                    placeholder="Learners will type their answer here..."
                    disabled
                    rows={2}
                    value=""
                    onChange={() => {}}
                  />
                  <Box p={{ base: 3, md: 4 }} bg={softBg} borderRadius="xl">
                    <Text color={headingColor} fontWeight="500" fontSize="sm">
                      Accepted answers for auto-grading
                    </Text>
                    <Text fontSize="xs" color={secondaryTextColor} mb={3}>
                      Leave empty to grade this question manually.
                    </Text>
                    <VStack align="stretch" spacing={2}>
                      {options.map((opt, idx) => (
                        <HStack key={`txt-ans-${idx}`}>
                          <Box flex={1} minW={0}>
                            <CustomInput
                              type="text"
                              name={`acceptedAnswer-${idx}`}
                              placeholder="Enter an accepted answer"
                              value={opt.answer}
                              onChange={(e: any) =>
                                setOptions(
                                  options.map((o, i) =>
                                    i === idx ? { ...o, answer: e.target.value, correct: true } : o
                                  )
                                )
                              }
                            />
                          </Box>
                          <IconButton
                            aria-label="Remove answer"
                            icon={<FaTrash size={12} />}
                            size="sm"
                            variant="ghost"
                            colorScheme="red"
                            onClick={() => setOptions(options.filter((_, i) => i !== idx))}
                          />
                        </HStack>
                      ))}
                      <Button
                        size="sm"
                        leftIcon={<FaPlus size={11} />}
                        variant="outline"
                        borderStyle="dashed"
                        colorScheme="brand"
                        borderRadius="xl"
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
                      >
                        Add accepted answer
                      </Button>
                    </VStack>
                  </Box>
                </VStack>
              )}

              {questionType === "rating" && (
                <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4} p={{ base: 3, md: 4 }} bg={softBg} borderRadius="xl">
                  <CustomInput
                    type="select"
                    name="ratingLevels"
                    label="Levels"
                    options={[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({
                      label: String(n),
                      value: String(n),
                    }))}
                    value={{ label: String(ratingConfig.levels), value: String(ratingConfig.levels) }}
                    onChange={(selected: any) =>
                      setRatingConfig({ ...ratingConfig, levels: Number(selected?.value || 5) })
                    }
                  />
                  <CustomInput
                    type="select"
                    name="ratingSymbol"
                    label="Symbol"
                    options={[
                      { label: "Star", value: "Star" },
                      { label: "Number (1, 2, 3)", value: "Number" },
                    ]}
                    value={[
                      { label: "Star", value: "Star" },
                      { label: "Number (1, 2, 3)", value: "Number" },
                    ].find((o) => o.value === ratingConfig.symbol)}
                    onChange={(selected: any) =>
                      setRatingConfig({ ...ratingConfig, symbol: selected?.value || "Star" })
                    }
                  />
                </SimpleGrid>
              )}

              {questionType === "date" && (
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} p={{ base: 3, md: 4 }} bg={softBg} borderRadius="xl">
                  <Box>
                    <Text color={headingColor} fontWeight="500" fontSize="sm" mb={2}>
                      Learner preview
                    </Text>
                    <CustomInput type="date" name="datePreview" disabled value="" onChange={() => {}} />
                  </Box>
                  <Box>
                    <Text color={headingColor} fontWeight="500" fontSize="sm" mb={2}>
                      Correct date (optional)
                    </Text>
                    <CustomInput
                      type="date"
                      name="correctDate"
                      value={options.length > 0 ? options[0].answer : ""}
                      onChange={(e: any) => {
                        const answer = e.target.value;
                        setOptions(
                          options.length === 0
                            ? [{ answer, correct: true, sequenceOrder: 1, description: "", matrixMatchId: "" }]
                            : options.map((o, i) => (i === 0 ? { ...o, answer, correct: true } : o))
                        );
                      }}
                    />
                    <Text fontSize="xs" color={secondaryTextColor} mt={1}>
                      Leave empty for manual grading.
                    </Text>
                  </Box>
                </SimpleGrid>
              )}

              {questionType === "fill_in_blanks" && (
                <Box bg={infoBoxBg} p={4} borderRadius="xl">
                  <Text fontSize="sm" color={infoBoxText}>
                    Type your sentence in the Question box and wrap each blank word in brackets, for
                    example <em>The capital of France is [Paris]</em>.
                  </Text>
                </Box>
              )}

              {(questionType === "image" || questionType === "video") && (
                <Box bg={infoBoxBg} p={4} borderRadius="xl">
                  <Text fontSize="sm" color={infoBoxText}>
                    Write your prompt above. Learners will get an upload control to submit their{" "}
                    {questionType} response.
                  </Text>
                </Box>
              )}

              {["choice", "text", "sequence", "matching", "matrix"].includes(questionType) && (
                <VStack spacing={2.5} align="stretch">
                  {questionType === "matrix" && (
                    <Box p={{ base: 3, md: 4 }} bg={softBg} borderRadius="xl" mb={2}>
                      <Text color={headingColor} fontSize="sm" fontWeight="500" mb={3}>
                        Columns
                      </Text>
                      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={2}>
                        {matrixColumns.map((col, idx) => (
                          <HStack key={`col-${idx}`}>
                            <Box flex={1} minW={0}>
                              <CustomInput
                                type="text"
                                name={`matrixCol-${idx}`}
                                value={col.text}
                                placeholder={`Column ${idx + 1} (e.g. Strongly agree)`}
                                onChange={(e: any) =>
                                  setMatrixColumns(
                                    matrixColumns.map((c, i) =>
                                      i === idx ? { ...c, text: e.target.value } : c
                                    )
                                  )
                                }
                              />
                            </Box>
                            <IconButton
                              aria-label="Remove column"
                              icon={<FaTrash size={12} />}
                              size="sm"
                              variant="ghost"
                              colorScheme="red"
                              onClick={() => setMatrixColumns(matrixColumns.filter((_, i) => i !== idx))}
                            />
                          </HStack>
                        ))}
                      </SimpleGrid>
                      <Button
                        size="sm"
                        mt={2}
                        leftIcon={<FaPlus size={11} />}
                        variant="ghost"
                        colorScheme="brand"
                        fontWeight="500"
                        onClick={() =>
                          setMatrixColumns([...matrixColumns, { text: `Column ${matrixColumns.length + 1}` }])
                        }
                      >
                        Add column
                      </Button>
                    </Box>
                  )}

                  {(questionType === "choice" || questionType === "text") && (
                    <Text fontSize="xs" color={secondaryTextColor}>
                      Switch on the correct answer.
                    </Text>
                  )}
                  {questionType === "matrix" && (
                    <Text color={headingColor} fontSize="sm" fontWeight="500">
                      Rows
                    </Text>
                  )}

                  {options.map((opt, idx) => (
                    <Flex
                      key={idx}
                      direction={{ base: "column", md: "row" }}
                      align={{ base: "stretch", md: "center" }}
                      gap={{ base: 2, md: 3 }}
                      p={{ base: 3, md: 2.5 }}
                      bg={softBg}
                      borderRadius="xl"
                      borderWidth="1px"
                      borderColor={opt.correct && questionType === "choice" ? "green.400" : "transparent"}
                      _focusWithin={{ borderColor: "brand.500" }}
                      transition="border-color 0.2s"
                    >
                      <HStack flex={1} minW={0} spacing={3}>
                        <Flex
                          w="28px"
                          h="28px"
                          flexShrink={0}
                          align="center"
                          justify="center"
                          borderRadius={questionType === "sequence" ? "full" : "lg"}
                          bg={opt.correct && questionType === "choice" ? "green.500" : cardBg}
                          color={opt.correct && questionType === "choice" ? "white" : secondaryTextColor}
                          fontSize="xs"
                          fontWeight="600"
                        >
                          {questionType === "sequence" ? opt.sequenceOrder : String.fromCharCode(65 + idx)}
                        </Flex>
                        <Box flex={1} minW={0}>
                          <CustomInput
                            type="text"
                            name={`option-${idx}`}
                            placeholder={
                              questionType === "matching"
                                ? `Prompt ${idx + 1}`
                                : questionType === "matrix"
                                  ? `Row ${idx + 1}`
                                  : `Option ${idx + 1}`
                            }
                            value={opt.answer}
                            onChange={(e: any) => handleOptionChange(idx, "answer", e.target.value)}
                          />
                        </Box>
                      </HStack>

                      {questionType === "matching" && (
                        <HStack flex={1} minW={0} spacing={3}>
                          <Flex w="28px" justify="center" flexShrink={0}>
                            <Icon as={FaLink} color="brand.500" boxSize={3} />
                          </Flex>
                          <Box flex={1} minW={0}>
                            <CustomInput
                              type="text"
                              name={`match-${idx}`}
                              placeholder={`Match ${idx + 1}`}
                              value={opt.matrixMatchId}
                              onChange={(e: any) => handleOptionChange(idx, "matrixMatchId", e.target.value)}
                            />
                          </Box>
                        </HStack>
                      )}

                      <HStack justify={{ base: "space-between", md: "flex-end" }} flexShrink={0}>
                        {(questionType === "choice" || questionType === "text") && (
                          <HStack spacing={2}>
                            <CustomInput
                              type="switch"
                              name={`correct-${idx}`}
                              size="sm"
                              colorScheme="green"
                              value={opt.correct}
                              onChange={(e: any) => handleOptionChange(idx, "correct", e.target.checked)}
                            />
                            <Text
                              fontSize="xs"
                              fontWeight="500"
                              minW="52px"
                              color={opt.correct ? "green.500" : secondaryTextColor}
                            >
                              {opt.correct ? "Correct" : "Incorrect"}
                            </Text>
                          </HStack>
                        )}
                        {questionType === "sequence" && (
                          <HStack spacing={1}>
                            <IconButton
                              aria-label="Move up"
                              icon={<FaArrowUp size={11} />}
                              size="sm"
                              variant="ghost"
                              onClick={() => handleMoveOption(idx, "up")}
                              isDisabled={idx === 0}
                            />
                            <IconButton
                              aria-label="Move down"
                              icon={<FaArrowDown size={11} />}
                              size="sm"
                              variant="ghost"
                              onClick={() => handleMoveOption(idx, "down")}
                              isDisabled={idx === options.length - 1}
                            />
                          </HStack>
                        )}
                        <IconButton
                          ml="auto"
                          aria-label="Remove option"
                          icon={<FaTrash size={12} />}
                          colorScheme="red"
                          variant="ghost"
                          size="sm"
                          _hover={{ bg: deleteHoverBg }}
                          onClick={() => handleRemoveOption(idx)}
                        />
                      </HStack>
                    </Flex>
                  ))}

                  <Button
                    w="full"
                    h="40px"
                    leftIcon={<FaPlus size={11} />}
                    variant="outline"
                    borderStyle="dashed"
                    colorScheme="brand"
                    borderRadius="xl"
                    fontSize="sm"
                    fontWeight="500"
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
              )}
            </Box>

            {/* Question settings */}
            <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={3}>
              <Flex justify="space-between" align="center" px={4} py={3} borderWidth="1px" borderColor={borderColor} borderRadius="xl">
                <Text fontSize="sm" fontWeight="500" color={headingColor}>
                  Required
                </Text>
                <Box>
                  <CustomInput
                    type="switch"
                    name="required"
                    size="sm"
                    value={isRequired}
                    onChange={(e: any) => setIsRequired(e.target.checked)}
                  />
                </Box>
              </Flex>
              {(questionType === "choice" || questionType === "image") && (
                <Flex justify="space-between" align="center" px={4} py={3} borderWidth="1px" borderColor={borderColor} borderRadius="xl">
                  <Text fontSize="sm" fontWeight="500" color={headingColor}>
                    Multiple answers
                  </Text>
                  <Box>
                    <CustomInput
                      type="switch"
                      name="multipleAnswers"
                      size="sm"
                      value={isMultipleChoice}
                      onChange={(e: any) => setIsMultipleChoice(e.target.checked)}
                    />
                  </Box>
                </Flex>
              )}
            </SimpleGrid>

            {/* Advanced */}
            <Box borderWidth="1px" borderColor={borderColor} borderRadius="xl" overflow="hidden">
              <Button
                w="full"
                h="44px"
                variant="ghost"
                borderRadius="0"
                justifyContent="space-between"
                px={4}
                fontSize="sm"
                fontWeight="500"
                color={headingColor}
                rightIcon={showAdvanced ? <FaChevronUp /> : <FaChevronDown />}
                aria-expanded={showAdvanced}
                _hover={{ bg: advancedHoverBg }}
                onClick={() => setShowAdvanced(!showAdvanced)}
              >
                Scoring and explanation
              </Button>
              <Collapse in={showAdvanced} animateOpacity>
                <VStack spacing={4} align="stretch" p={{ base: 3, md: 4 }} bg={softBg}>
                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                    <Box>
                      <CustomInput
                        type="number"
                        name="negativePoints"
                        label="Negative points (penalty)"
                        value={negativePoints}
                        onChange={(e: any) => setNegativePoints(Number(e.target.value))}
                      />
                      <Text fontSize="xs" color={secondaryTextColor} mt={1}>
                        Points deducted for a wrong answer.
                      </Text>
                    </Box>
                    <Flex justify="space-between" align="center" gap={3}>
                      <Box>
                        <Text color={headingColor} fontSize="sm" fontWeight="500">
                          Partial credit
                        </Text>
                        <Text fontSize="xs" color={secondaryTextColor}>
                          Award points for partly correct multi-select answers.
                        </Text>
                      </Box>
                      <Box>
                        <CustomInput
                          type="switch"
                          name="partialCredit"
                          size="sm"
                          value={allowPartialCredit}
                          onChange={(e: any) => setAllowPartialCredit(e.target.checked)}
                        />
                      </Box>
                    </Flex>
                  </SimpleGrid>
                  <Divider borderColor={borderColor} />
                  <CustomInput
                    type="textarea"
                    name="explanation"
                    label="Post-grading explanation"
                    value={explanation}
                    onChange={(e: any) => setExplanation(e.target.value)}
                    placeholder="Explain why the answer is correct (shown after submission)."
                    rows={3}
                  />
                </VStack>
              </Collapse>
            </Box>
          </VStack>

          {/* Actions */}
          <Flex
            direction={{ base: "column-reverse", sm: "row" }}
            justify="flex-end"
            gap={2}
            px={{ base: 4, md: 6 }}
            py={4}
            borderTopWidth="1px"
            borderColor={borderColor}
          >
            <Button
              variant="ghost"
              h="40px"
              borderRadius="xl"
              fontSize="sm"
              fontWeight="500"
              color={secondaryTextColor}
              onClick={resetQuestionForm}
            >
              Cancel
            </Button>
            <Button
              colorScheme="brand"
              h="40px"
              px={8}
              borderRadius="xl"
              fontSize="sm"
              fontWeight="500"
              onClick={handleSaveQuestion}
              isLoading={isSavingQuestion}
            >
              {editingQuestionId ? "Update question" : "Save question"}
            </Button>
          </Flex>
        </Box>
      )}
    </Box>
  );
}
