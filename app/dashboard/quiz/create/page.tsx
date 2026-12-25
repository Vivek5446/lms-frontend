"use client";

import {
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Icon,
  IconButton,
  Stack,
  Text,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiClipboard, FiSettings } from "react-icons/fi";
import QuizSettingsForm from "../components/QuizSettingsForm";

export default function CreateQuizPage() {
  const router = useRouter();
  const toast = useToast();

  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const headingColor = useColorModeValue("gray.800", "gray.100");
  const secondaryTextColor = useColorModeValue("gray.500", "gray.400");
  const backBg = useColorModeValue("gray.50", "whiteAlpha.100");
  const backHoverBg = useColorModeValue("gray.100", "whiteAlpha.200");
  const backColor = useColorModeValue("gray.600", "gray.300");

  const handleQuizSaved = (newQuizId?: string) => {
    if (!newQuizId) return;
    router.push(`/dashboard/quiz/edit?id=${newQuizId}&tab=questions`);
  };

  return (
    <Box bg="transparent" minW={0}>
      <Stack spacing={{ base: 3, md: 4 }}>
        {/* Header (matches Dashboard, Users, Quizzes) */}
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
            direction={{ base: "column", md: "row" }}
            justify="space-between"
            align={{ base: "stretch", md: "center" }}
            gap={{ base: 2.5, md: 4 }}
          >
            <HStack spacing={{ base: 2.5, md: 3 }} align="center" minW={0}>
              <IconButton
                aria-label="Back to quizzes"
                icon={<FiArrowLeft size={16} />}
                onClick={() => router.push("/dashboard/quiz")}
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
                  Create quiz
                </Heading>
                <Text
                  display={{ base: "none", sm: "block" }}
                  fontSize="13px"
                  fontWeight="400"
                  color={secondaryTextColor}
                  mt={0.5}
                  noOfLines={1}
                >
                  Configure quiz settings before adding questions
                </Text>
              </Box>
            </HStack>

            <HStack spacing={2} w={{ base: "full", md: "auto" }} flexShrink={0}>
              <Button
                variant="solid"
                colorScheme="brand"
                leftIcon={<Icon as={FiSettings} boxSize={3.5} />}
                borderRadius="xl"
                size="sm"
                h="36px"
                flex={{ base: 1, md: "none" }}
                px={4}
                fontSize="xs"
                fontWeight="500"
              >
                Settings
              </Button>
              <Button
                variant="outline"
                color={secondaryTextColor}
                borderColor={borderColor}
                leftIcon={<Icon as={FiClipboard} boxSize={3.5} />}
                borderRadius="xl"
                size="sm"
                h="36px"
                flex={{ base: 1, md: "none" }}
                px={4}
                fontSize="xs"
                fontWeight="500"
                onClick={() => {
                  toast({
                    title: "Save quiz settings first",
                    status: "info",
                    duration: 2500,
                  });
                }}
                _hover={{ bg: backBg }}
              >
                Questions
              </Button>
            </HStack>
          </Flex>
        </Box>

        <QuizSettingsForm onSaved={handleQuizSaved} />
      </Stack>
    </Box>
  );
}
