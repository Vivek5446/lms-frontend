"use client";

import {
  Badge,
  Box,
  Button,
  Checkbox,
  Flex,
  Heading,
  HStack,
  Icon,
  Input,
  Radio,
  RadioGroup,
  Select,
  Stack,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import { FiStar, FiUploadCloud, FiVideo } from "react-icons/fi";

export default function QuizPreview({
  quizData,
}: {
  quizData: any;
  themeColor?: string;
}) {
  const cardBg = useColorModeValue("white", "gray.800");
  const softBg = useColorModeValue("gray.50", "whiteAlpha.50");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const headingColor = useColorModeValue("gray.800", "gray.100");
  const secondaryTextColor = useColorModeValue("gray.500", "gray.400");

  const questions = quizData?.questions || [];

  return (
    <Box w="full" mx="auto" minW={0}>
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
        <Box px={{ base: 4, md: 6 }} py={{ base: 3.5, md: 5 }}>
          <Flex align="center" justify="space-between" gap={2} mb={1}>
            <Heading
              fontSize={{ base: "md", md: "lg" }}
              color={headingColor}
              fontWeight="600"
              noOfLines={2}
            >
              {quizData?.title || "Untitled quiz"}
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
              Preview
            </Badge>
          </Flex>
          {quizData?.description && (
            <Text color={secondaryTextColor} fontSize="xs" lineHeight="1.5">
              {quizData.description}
            </Text>
          )}
        </Box>
      </Box>

      {/* Questions Preview */}
      <VStack spacing={{ base: 3, md: 4 }} align="stretch">
        {questions.length === 0 ? (
          <Box
            bg={cardBg}
            p={{ base: 6, md: 10 }}
            borderRadius={{ base: "xl", md: "2xl" }}
            borderWidth="1px"
            borderColor={borderColor}
            boxShadow="xs"
            textAlign="center"
          >
            <Text fontSize="sm" color={secondaryTextColor}>
              No questions added yet. Switch to the Questions tab to add some.
            </Text>
          </Box>
        ) : (
          questions.map((q: any, idx: number) => (
            <Box
              key={q._id || idx}
              bg={cardBg}
              p={{ base: 4, md: 6 }}
              borderRadius={{ base: "xl", md: "2xl" }}
              boxShadow="xs"
              borderWidth="1px"
              borderColor={borderColor}
            >
              <Heading
                fontSize={{ base: "sm", md: "md" }}
                color={headingColor}
                fontWeight="600"
                mb={q.subtitle ? 1 : 3.5}
              >
                {idx + 1}.{" "}
                {q.questionType === "fill_in_blanks"
                  ? "Fill in the blanks:"
                  : q.question}
                {q.isRequired && (
                  <Text as="span" color="red.500" ml={1}>
                    *
                  </Text>
                )}
              </Heading>

              {q.subtitle && (
                <Text fontSize="xs" color={secondaryTextColor} mb={3.5}>
                  {q.subtitle}
                </Text>
              )}

              {/* Fill in the blanks */}
              {q.questionType === "fill_in_blanks" && (
                <Box lineHeight="2.3" fontSize={{ base: "sm", md: "md" }} color={headingColor}>
                  {q.question.split(/(\[.*?\])/).map((part: string, i: number) => {
                    if (part.startsWith("[") && part.endsWith("]")) {
                      return (
                        <Input
                          key={i}
                          display="inline-block"
                          w={{ base: "110px", sm: "140px" }}
                          mx={1.5}
                          size="xs"
                          bg={softBg}
                          borderColor="brand.400"
                          focusBorderColor="brand.500"
                          borderRadius="md"
                        />
                      );
                    }
                    return <span key={i}>{part}</span>;
                  })}
                </Box>
              )}

              {/* Image or Video */}
              {(q.questionType === "image" || q.questionType === "video") && (
                <Flex
                  direction="column"
                  align="center"
                  justify="center"
                  p={{ base: 6, md: 8 }}
                  borderStyle="dashed"
                  borderWidth="1.5px"
                  borderColor={borderColor}
                  borderRadius="xl"
                  bg={softBg}
                >
                  <Icon
                    as={q.questionType === "image" ? FiUploadCloud : FiVideo}
                    boxSize={8}
                    color="brand.500"
                    mb={3}
                  />
                  <Button
                    colorScheme="brand"
                    variant="outline"
                    size="sm"
                    borderRadius="xl"
                    fontWeight="500"
                    onClick={() => {
                      const input = document.createElement("input");
                      input.type = "file";
                      input.accept = q.questionType === "image" ? "image/*" : "video/*";
                      input.click();
                    }}
                  >
                    {q.questionType === "image" ? "Upload image" : "Record / upload video"}
                  </Button>
                </Flex>
              )}

              {/* Matching */}
              {q.questionType === "matching" && (
                <VStack spacing={2.5} align="stretch">
                  {q.answers?.map((ans: any, aIdx: number) => (
                    <Stack
                      key={aIdx}
                      direction={{ base: "column", sm: "row" }}
                      spacing={{ base: 2, sm: 3 }}
                    >
                      <Box
                        flex={1}
                        p={2.5}
                        bg={softBg}
                        borderRadius="xl"
                        borderWidth="1px"
                        borderColor={borderColor}
                      >
                        <Text fontSize="sm" fontWeight="400" color={headingColor}>
                          {ans.answer}
                        </Text>
                      </Box>
                      <Select
                        flex={1}
                        size="sm"
                        borderRadius="xl"
                        placeholder="Select match..."
                        bg={softBg}
                        focusBorderColor="brand.500"
                      >
                        {q.answers?.map((matchOpt: any, mIdx: number) => (
                          <option key={mIdx} value={matchOpt.matrixMatchId}>
                            {matchOpt.matrixMatchId}
                          </option>
                        ))}
                      </Select>
                    </Stack>
                  ))}
                </VStack>
              )}

              {/* Matrix */}
              {q.questionType === "matrix" && (
                <Box overflowX="auto">
                  <Table variant="simple" size="sm">
                    <Thead>
                      <Tr>
                        <Th textTransform="none" fontWeight="500" />
                        {q.matrixColumns?.map((col: any, cIdx: number) => (
                          <Th key={cIdx} textAlign="center" textTransform="none" fontWeight="500">
                            {col.text}
                          </Th>
                        ))}
                      </Tr>
                    </Thead>
                    <Tbody>
                      {q.answers?.map((ans: any, aIdx: number) => (
                        <Tr key={aIdx}>
                          <Td fontSize="sm" fontWeight="400">
                            {ans.answer}
                          </Td>
                          {q.matrixColumns?.map((_: any, cIdx: number) => (
                            <Td key={cIdx} textAlign="center">
                              <Radio name={`matrix-${idx}-${aIdx}`} colorScheme="brand" />
                            </Td>
                          ))}
                        </Tr>
                      ))}
                    </Tbody>
                  </Table>
                </Box>
              )}

              {/* Sequence */}
              {q.questionType === "sequence" && (
                <VStack spacing={2.5} align="stretch">
                  {q.answers?.map((ans: any, aIdx: number) => (
                    <HStack
                      key={aIdx}
                      p={2.5}
                      bg={softBg}
                      borderRadius="xl"
                      borderWidth="1px"
                      borderColor={borderColor}
                      spacing={3}
                    >
                      <Select
                        w="72px"
                        size="sm"
                        borderRadius="lg"
                        defaultValue={aIdx + 1}
                        focusBorderColor="brand.500"
                      >
                        {q.answers?.map((_: any, sIdx: number) => (
                          <option key={sIdx} value={sIdx + 1}>
                            {sIdx + 1}
                          </option>
                        ))}
                      </Select>
                      <Text fontSize="sm" fontWeight="400" color={headingColor}>
                        {ans.answer}
                      </Text>
                    </HStack>
                  ))}
                </VStack>
              )}

              {/* Choice */}
              {(q.questionType === "choice" || !q.questionType) &&
                (q.isMultipleChoice ? (
                  <Stack spacing={2.5}>
                    {q.answers?.map((ans: any, aIdx: number) => (
                      <Checkbox key={aIdx} colorScheme="brand" size="md">
                        <Text fontSize="sm" color={headingColor}>
                          {ans.answer}
                        </Text>
                      </Checkbox>
                    ))}
                  </Stack>
                ) : (
                  <RadioGroup>
                    <Stack spacing={2.5}>
                      {q.answers?.map((ans: any, aIdx: number) => (
                        <Radio key={aIdx} value={String(aIdx)} colorScheme="brand" size="md">
                          <Text fontSize="sm" color={headingColor}>
                            {ans.answer}
                          </Text>
                        </Radio>
                      ))}
                    </Stack>
                  </RadioGroup>
                ))}

              {/* Text Input */}
              {q.questionType === "text_input" && (
                <Input
                  placeholder="Enter your answer"
                  size="sm"
                  borderRadius="xl"
                  bg={softBg}
                  focusBorderColor="brand.500"
                />
              )}

              {/* Rating */}
              {q.questionType === "rating" && (
                <Stack direction="row" spacing={2} mt={1} flexWrap="wrap">
                  {Array.from({ length: q.ratingConfig?.levels || 5 }, (_, i) => i + 1).map(
                    (level) => (
                      <Flex
                        key={level}
                        w="34px"
                        h="34px"
                        borderRadius="lg"
                        borderWidth="1px"
                        borderColor={borderColor}
                        bg={softBg}
                        align="center"
                        justify="center"
                        color={secondaryTextColor}
                      >
                        {q.ratingConfig?.symbol === "Number" ? (
                          <Text fontSize="xs" fontWeight="500">
                            {level}
                          </Text>
                        ) : (
                          <FiStar size={16} />
                        )}
                      </Flex>
                    )
                  )}
                </Stack>
              )}

              {/* Date */}
              {q.questionType === "date" && (
                <Input
                  type="date"
                  size="sm"
                  borderRadius="xl"
                  maxW={{ base: "full", sm: "220px" }}
                  bg={softBg}
                  focusBorderColor="brand.500"
                />
              )}
            </Box>
          ))
        )}
      </VStack>

      {questions.length > 0 && (
        <Flex justify="flex-end" mt={5}>
          <Button
            colorScheme="brand"
            size="md"
            px={8}
            borderRadius="xl"
            fontWeight="500"
          >
            Submit
          </Button>
        </Flex>
      )}
    </Box>
  );
}
