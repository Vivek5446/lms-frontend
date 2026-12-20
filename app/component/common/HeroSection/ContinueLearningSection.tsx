"use client";

import {
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Icon,
  Image,
  Progress,
  SimpleGrid,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import React from "react";
import {
  FiArrowRight,
  FiBookOpen,
  FiClock,
  FiPlay,
} from "react-icons/fi";

export interface ContinueLearningCourse {
  courseId: string;
  title: string;
  progress?: number;
  image?: string;
  thumbnail?: string;
  category?: string;
  duration?: string;
}

interface ContinueLearningSectionProps {
  courses: ContinueLearningCourse[];
  onContinue: (course: ContinueLearningCourse) => void;
  onViewAll?: () => void;
}

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const ContinueLearningSection: React.FC<ContinueLearningSectionProps> = ({
  courses,
  onContinue,
  onViewAll,
}) => {
  const sectionBg = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const fallbackBg = useColorModeValue("gray.100", "gray.700");
  const primaryText = useColorModeValue("gray.900", "gray.50");
  const secondaryText = useColorModeValue("gray.600", "gray.400");
  const borderColor = useColorModeValue("gray.200", "whiteAlpha.100");
  const hoverBorderColor = useColorModeValue("gray.300", "whiteAlpha.200");
  const progressBg = useColorModeValue("gray.100", "whiteAlpha.200");
  const cardHoverShadow = useColorModeValue(
    "0 6px 20px rgba(0, 0, 0, 0.05)",
    "none",
  );

  if (!courses.length) {
    return null;
  }

  return (
    <Box
      as="section"
      bg={sectionBg}
      borderBottomWidth="1px"
      borderColor={borderColor}
      py={{ base: 6, md: 8 }}
    >
      <Box
        maxW="1480px"
        mx="auto"
        px={{ base: 4, sm: 6, md: 8, lg: 12, xl: 16 }}
      >
        {/* Section header */}
        <Flex
          align={{ base: "flex-start", sm: "center" }}
          justify="space-between"
          direction={{ base: "column", sm: "row" }}
          gap={3}
          mb={{ base: 4, md: 5 }}
        >
          <Box>
            <HStack spacing={2} mb={1}>
              <Box w="16px" h="2px" bg="brand.500" borderRadius="full" />
              <Text fontSize="xs" fontWeight="500" color={secondaryText}>
                Your learning
              </Text>
            </HStack>

            <Heading
              color={primaryText}
              fontSize={{ base: "md", md: "lg" }}
              fontWeight="500"
              letterSpacing="-0.015em"
            >
              Continue learning
            </Heading>
          </Box>

          {onViewAll ? (
            <Button
              variant="ghost"
              colorScheme="brand"
              size="sm"
              rightIcon={<FiArrowRight size={16} />}
              borderRadius="lg"
              fontWeight="500"
              onClick={onViewAll}
            >
              View all
            </Button>
          ) : null}
        </Flex>

        {/* Three cards per desktop row */}
        <SimpleGrid
          columns={{
            base: 1,
            md: 2,
            xl: 3,
          }}
          spacing={4}
        >
          {courses.slice(0, 3).map((course) => {
            const progress = Math.min(
              100,
              Math.max(0, Math.round(Number(course.progress || 0))),
            );

            const courseImage = course.image || course.thumbnail;
            const hasStarted = progress > 0;

            return (
              <Flex
                key={course.courseId}
                role="group"
                overflow="hidden"
                minH="112px"
                bg={cardBg}
                borderWidth="1px"
                borderColor={borderColor}
                borderRadius="xl"
                transition={`border-color 150ms ${EASE}, box-shadow 150ms ${EASE}, transform 120ms ${EASE}`}
                cursor="pointer"
                onClick={() => onContinue(course)}
                _hover={{
                  borderColor: hoverBorderColor,
                  boxShadow: cardHoverShadow,
                }}
                _active={{ transform: "scale(0.99)" }}
              >
                {/* Course thumbnail */}
                <Box
                  position="relative"
                  flexShrink={0}
                  w={{ base: "96px", md: "108px" }}
                  minH="100%"
                  overflow="hidden"
                  bg={courseImage ? undefined : fallbackBg}
                >
                  {courseImage ? (
                    <>
                      <Image
                        src={courseImage}
                        alt={course.title}
                        w="100%"
                        h="100%"
                        objectFit="cover"
                        transition={`transform 300ms ${EASE}`}
                        _groupHover={{
                          transform: "scale(1.03)",
                        }}
                      />
                      <Box
                        position="absolute"
                        inset={0}
                        bgGradient="linear(to-t, blackAlpha.500, transparent)"
                      />
                    </>
                  ) : (
                    <Flex
                      position="absolute"
                      inset={0}
                      align="center"
                      justify="center"
                    >
                      <Icon as={FiBookOpen} boxSize={5} color={secondaryText} />
                    </Flex>
                  )}

                  <Box
                    position="absolute"
                    left={2}
                    bottom={2}
                    display="grid"
                    placeItems="center"
                    w="24px"
                    h="24px"
                    borderRadius="md"
                    bg={cardBg}
                    color={primaryText}
                    borderWidth="1px"
                    borderColor={borderColor}
                  >
                    <Icon as={FiPlay} ml="1px" boxSize={3} />
                  </Box>
                </Box>

                {/* Course details */}
                <Flex
                  flex={1}
                  minW={0}
                  p={{ base: 3, md: 4 }}
                  gap={2}
                  direction="column"
                  justify="space-between"
                >
                  <Box minW={0}>
                    {course.category ? (
                      <Text
                        mb={0.5}
                        color="brand.500"
                        fontSize="xs"
                        fontWeight="500"
                        noOfLines={1}
                      >
                        {course.category}
                      </Text>
                    ) : null}

                    <Text
                      color={primaryText}
                      fontSize="sm"
                      fontWeight="600"
                      lineHeight="1.35"
                      noOfLines={2}
                    >
                      {course.title}
                    </Text>

                    <HStack mt={1.5} spacing={2} color={secondaryText}>
                      <HStack spacing={1}>
                        <Icon as={FiClock} boxSize={3} />
                        <Text fontSize="xs" fontWeight="400" noOfLines={1}>
                          {course.duration || "Self-paced"}
                        </Text>
                      </HStack>

                      <Text
                        fontSize="xs"
                        fontWeight="500"
                        sx={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {progress}%
                      </Text>
                    </HStack>
                  </Box>

                  <HStack spacing={3} align="center">
                    <Progress
                      value={progress}
                      flex={1}
                      h="6px"
                      borderRadius="full"
                      bg={progressBg}
                      colorScheme="brand"
                      sx={{
                        "& > div": {
                          borderRadius: "999px",
                        },
                      }}
                    />
                    <Button
                      size="xs"
                      minW="auto"
                      h="28px"
                      px={3}
                      colorScheme="brand"
                      borderRadius="lg"
                      fontSize="xs"
                      fontWeight="500"
                      onClick={(event) => {
                        event.stopPropagation();
                        onContinue(course);
                      }}
                    >
                      {hasStarted ? "Continue" : "Start"}
                    </Button>
                  </HStack>
                </Flex>
              </Flex>
            );
          })}
        </SimpleGrid>
      </Box>
    </Box>
  );
};

export default ContinueLearningSection;
