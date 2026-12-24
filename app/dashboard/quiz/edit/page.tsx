"use client";

import {
  Box,
  Button,
  Center,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  Heading,
  HStack,
  Icon,
  IconButton,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
  Tooltip,
  useColorModeValue,
  useDisclosure,
  useTheme,
  useToast,
} from "@chakra-ui/react";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FaPalette } from "react-icons/fa";
import { FiArrowLeft, FiCheck } from "react-icons/fi";
import QuestionBuilder from "../components/QuestionBuilder";
import QuizPreview from "../components/QuizPreview";
import QuizSettingsForm from "../components/QuizSettingsForm";

const PRESET_THEMES = [
  "#0078D4",
  "#107C41",
  "#D83B01",
  "#E3008C",
  "#5C2D91",
  "#00B7C3",
  "#00188F",
  "#FFB900",
  "#A4262C",
  "#8764B8",
  "#498205",
  "#008272",
];

export default function EditQuizPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const theme = useTheme();
  const brandScale = (theme.colors?.brand || {}) as Record<number, string>;
  const defaultBrandColor = brandScale[500] || "#2563EB";

  const quizId = searchParams.get("id") as string;
  const initialTab = searchParams.get("tab") as
    | "settings"
    | "questions"
    | "preview"
    | null;

  const [activeTab, setActiveTab] = useState<"settings" | "questions" | "preview">(
    initialTab || "settings"
  );
  const [quizData, setQuizData] = useState<any>(null);
  const [isFetching, setIsFetching] = useState(true);
  const {
    isOpen: isThemeOpen,
    onOpen: onThemeOpen,
    onClose: onThemeClose,
  } = useDisclosure();
  const [activeTheme, setActiveTheme] = useState(defaultBrandColor);

  useEffect(() => {
    if (quizData?.theme?.primaryColor) {
      setActiveTheme(quizData.theme.primaryColor);
    } else {
      setActiveTheme(defaultBrandColor);
    }
  }, [quizData, defaultBrandColor]);

  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const headingColor = useColorModeValue("gray.800", "gray.100");
  const secondaryTextColor = useColorModeValue("gray.500", "gray.400");
  const backBg = useColorModeValue("gray.50", "whiteAlpha.100");
  const backHoverBg = useColorModeValue("gray.100", "whiteAlpha.200");
  const backColor = useColorModeValue("gray.600", "gray.300");
  const tabListBg = useColorModeValue("gray.100", "whiteAlpha.100");
  const activeTabBg = useColorModeValue("white", "gray.700");

  useEffect(() => {
    if (quizId) {
      fetchQuizDetails();
    }
  }, [quizId]);

  const fetchQuizDetails = async () => {
    setIsFetching(true);
    try {
      const response = await axios.get(`/quiz/${quizId}`);
      setQuizData(response.data.data);
    } catch {
      toast({ title: "Failed to load quiz", status: "error" });
    } finally {
      setIsFetching(false);
    }
  };

  const handleQuizSaved = () => {
    fetchQuizDetails();
  };

  const handleThemeChange = async (color: string) => {
    setActiveTheme(color);
    setQuizData({
      ...quizData,
      theme: { ...quizData.theme, primaryColor: color },
    });
    try {
      await axios.put(`/quiz/${quizId}`, { theme: { primaryColor: color } });
      toast({ title: "Theme updated", status: "success", duration: 2000 });
    } catch {
      toast({ title: "Failed to update theme", status: "error" });
    }
  };

  if (isFetching) {
    return (
      <Center h="60vh" bg="transparent">
        <Spinner size="lg" color="brand.500" />
      </Center>
    );
  }

  if (!quizData) {
    return (
      <Center h="60vh" bg="transparent">
        <Text fontSize="sm" color={secondaryTextColor}>
          Quiz not found.
        </Text>
      </Center>
    );
  }

  const tabs: { key: "questions" | "settings" | "preview"; label: string }[] = [
    { key: "questions", label: "Questions" },
    { key: "settings", label: "Settings" },
    { key: "preview", label: "Preview" },
  ];

  return (
    <Box bg="transparent" minW={0}>
      <Drawer isOpen={isThemeOpen} placement="right" onClose={onThemeClose} size="sm">
        <DrawerOverlay />
        <DrawerContent bg={cardBg}>
          <DrawerCloseButton />
          <DrawerHeader fontSize="md" fontWeight="600" color={headingColor}>
            Quiz accent color
          </DrawerHeader>
          <DrawerBody>
            <Heading fontSize="xs" fontWeight="500" mb={3} color={secondaryTextColor}>
              Solid colors
            </Heading>
            <SimpleGrid columns={4} spacing={3} mb={6}>
              {PRESET_THEMES.map((color) => (
                <Box
                  key={color}
                  w="100%"
                  h="48px"
                  bg={color}
                  borderRadius="xl"
                  cursor="pointer"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  borderWidth={activeTheme === color ? "3px" : "1px"}
                  borderColor={activeTheme === color ? "brand.400" : "transparent"}
                  onClick={() => handleThemeChange(color)}
                  _hover={{ opacity: 0.85 }}
                >
                  {activeTheme === color && (
                    <Icon as={FiCheck} color="white" boxSize={5} />
                  )}
                </Box>
              ))}
            </SimpleGrid>
          </DrawerBody>
        </DrawerContent>
      </Drawer>

      <Stack spacing={{ base: 3, md: 4 }}>
        {/* Responsive Header Bar (no overlapping absolute tabs on mobile) */}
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
            direction={{ base: "column", lg: "row" }}
            justify="space-between"
            align={{ base: "stretch", lg: "center" }}
            gap={{ base: 2.5, lg: 4 }}
          >
            <Flex justify="space-between" align="center" gap={2} minW={0} flex={1}>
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
                    fontSize={{ base: "sm", md: "md" }}
                    fontWeight="600"
                    color={headingColor}
                    noOfLines={1}
                  >
                    {quizData.title}
                  </Heading>
                  <Text
                    display={{ base: "none", sm: "block" }}
                    fontSize="xs"
                    color={secondaryTextColor}
                    noOfLines={1}
                  >
                    Edit questions, settings, and preview
                  </Text>
                </Box>
              </HStack>

              <HStack spacing={2} flexShrink={0} display={{ base: "flex", lg: "none" }}>
                <Tooltip label="Theme color" hasArrow>
                  <IconButton
                    aria-label="Theme"
                    icon={<FaPalette size={14} />}
                    variant="outline"
                    borderColor={borderColor}
                    color={backColor}
                    onClick={onThemeOpen}
                    size="sm"
                    w="34px"
                    h="34px"
                    borderRadius="lg"
                  />
                </Tooltip>
                <Button
                  colorScheme="brand"
                  size="sm"
                  h="34px"
                  px={3.5}
                  borderRadius="lg"
                  fontSize="xs"
                  fontWeight="500"
                >
                  Send
                </Button>
              </HStack>
            </Flex>

            {/* Centered Tabs — inline on desktop, full-width bar on mobile */}
            <HStack
              spacing={1}
              bg={tabListBg}
              p={1}
              borderRadius="xl"
              w={{ base: "full", lg: "auto" }}
              justify="center"
            >
              {tabs.map((tab) => {
                const isSelected = activeTab === tab.key;
                return (
                  <Button
                    key={tab.key}
                    flex={{ base: 1, lg: "none" }}
                    size="xs"
                    h="30px"
                    px={4}
                    borderRadius="lg"
                    variant="ghost"
                    bg={isSelected ? activeTabBg : "transparent"}
                    color={isSelected ? headingColor : secondaryTextColor}
                    fontWeight={isSelected ? "600" : "500"}
                    boxShadow={isSelected ? "xs" : "none"}
                    _hover={{
                      bg: isSelected ? activeTabBg : "transparent",
                      color: headingColor,
                    }}
                    onClick={() => setActiveTab(tab.key)}
                  >
                    {tab.label}
                  </Button>
                );
              })}
            </HStack>

            <HStack spacing={2} flexShrink={0} display={{ base: "none", lg: "flex" }}>
              <Tooltip label="Theme color" hasArrow>
                <IconButton
                  aria-label="Theme"
                  icon={<FaPalette size={14} />}
                  variant="outline"
                  borderColor={borderColor}
                  color={backColor}
                  onClick={onThemeOpen}
                  size="sm"
                  w="36px"
                  h="36px"
                  borderRadius="xl"
                />
              </Tooltip>
              <Button
                colorScheme="brand"
                size="sm"
                h="36px"
                px={4}
                borderRadius="xl"
                fontSize="xs"
                fontWeight="500"
              >
                Send
              </Button>
            </HStack>
          </Flex>
        </Box>

        {/* Main Content */}
        <Box w="full" pb={8}>
          {activeTab === "settings" ? (
            <QuizSettingsForm initialData={quizData} onSaved={handleQuizSaved} />
          ) : activeTab === "questions" ? (
            <QuestionBuilder
              quizId={quizId}
              initialQuestions={quizData.questions || []}
              themeColor={activeTheme}
              quizTitle={quizData.title}
              quizDescription={quizData.description}
            />
          ) : (
            <QuizPreview quizData={quizData} themeColor={activeTheme} />
          )}
        </Box>
      </Stack>
    </Box>
  );
}
