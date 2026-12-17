// components/course/CourseCatalogHero.tsx

import {
  Box,
  Button,
  Grid,
  Heading,
  HStack,
  Icon,
  Image,
  Stack,
  Text,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import React from "react";
import {
  FiArrowRight,
  FiBookOpen,
  FiClock,
  FiPlay,
} from "react-icons/fi";

interface CourseCatalogHeroProps {
  totalCourses: number;
  onExploreCourses: () => void;
}

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const CourseCatalogHero: React.FC<CourseCatalogHeroProps> = ({
  totalCourses,
  onExploreCourses,
}) => {
  const heroBackground = useColorModeValue("gray.50", "gray.900");
  const cardBackground = useColorModeValue("white", "gray.800");
  const raisedSurface = useColorModeValue("gray.100", "gray.700");
  const borderColor = useColorModeValue("gray.200", "whiteAlpha.100");
  const primaryText = useColorModeValue("gray.900", "gray.50");
  const secondaryText = useColorModeValue("gray.600", "gray.300");
  const mutedText = useColorModeValue("gray.600", "gray.400");

  const imageOverlay = useColorModeValue(
    "linear(to-r, rgba(250,250,250,0.94) 0%, rgba(250,250,250,0.84) 48%, rgba(250,250,250,0.52) 100%)",
    "linear(to-r, rgba(20,20,21,0.95) 0%, rgba(20,20,21,0.86) 48%, rgba(20,20,21,0.58) 100%)",
  );

  const mobileOverlay = useColorModeValue(
    "linear(to-b, rgba(250,250,250,0.96), rgba(250,250,250,0.92))",
    "linear(to-b, rgba(20,20,21,0.96), rgba(20,20,21,0.92))",
  );

  const cardShadow = useColorModeValue(
    "0 8px 24px rgba(0, 0, 0, 0.06)",
    "none",
  );

  return (
    <Box
      as="section"
      position="relative"
      overflow="hidden"
      bg={heroBackground}
      borderBottomWidth="1px"
      borderColor={borderColor}
      minH={{ base: "360px", md: "400px", xl: "432px" }}
      isolation="isolate"
    >
      {/* Background image */}
      <Image
        src="/images/course-hero.webp"
        alt=""
        aria-hidden="true"
        position="absolute"
        inset={0}
        w="100%"
        h="100%"
        objectFit="cover"
        objectPosition={{ base: "66% center", md: "center" }}
      />

      {/* Responsive image overlay */}
      <Box
        position="absolute"
        inset={0}
        bgGradient={{ base: mobileOverlay, md: imageOverlay }}
      />

      <Grid
        position="relative"
        zIndex={2}
        maxW="1480px"
        minH="inherit"
        mx="auto"
        px={{ base: 4, sm: 6, md: 8, lg: 12, xl: 16 }}
        py={{ base: 8, md: 10, lg: 12 }}
        templateColumns={{ base: "1fr", lg: "minmax(0, 1fr) 360px" }}
        gap={{ base: 6, md: 8, lg: 12 }}
        alignItems="center"
      >
        {/* Hero content */}
        <VStack
          align="flex-start"
          spacing={0}
          maxW={{ base: "100%", lg: "640px" }}
        >
          <HStack spacing={2} mb={4}>
            <Box w="16px" h="2px" bg="brand.500" borderRadius="full" />
            <Text
              fontSize="sm"
              fontWeight="500"
              color={secondaryText}
              letterSpacing="0"
            >
              Course catalog
            </Text>
          </HStack>

          <Heading
            as="h1"
            fontSize={{
              base: "3xl",
              sm: "4xl",
              xl: "5xl",
            }}
            fontWeight="500"
            lineHeight={{ base: "1.12", md: "1.08" }}
            letterSpacing="-0.02em"
            color={primaryText}
            maxW="620px"
          >
            Practical courses for steady skill growth
          </Heading>

          <Text
            mt={4}
            maxW="540px"
            color={secondaryText}
            fontSize={{ base: "md", md: "lg" }}
            fontWeight="400"
            lineHeight="1.6"
          >
            Browse assigned modules, pick up where you left off, and learn on a
            schedule that fits your workday.
          </Text>

          <Stack
            direction={{ base: "column", sm: "row" }}
            mt={6}
            spacing={4}
            w={{ base: "100%", sm: "auto" }}
            align={{ base: "stretch", sm: "center" }}
          >
            <Button
              colorScheme="brand"
              h="44px"
              px={5}
              borderRadius="lg"
              fontSize="sm"
              fontWeight="500"
              rightIcon={<FiArrowRight size={16} />}
              onClick={onExploreCourses}
              transition={`background-color 150ms ${EASE}, transform 120ms ${EASE}`}
              _active={{ transform: "scale(0.98)" }}
            >
              Explore courses
            </Button>

            <HStack spacing={2} color={mutedText} px={1}>
              <Icon as={FiBookOpen} boxSize={4} />
              <Text
                fontSize="sm"
                fontWeight="400"
                sx={{ fontVariantNumeric: "tabular-nums" }}
              >
                {totalCourses.toLocaleString()} courses available
              </Text>
            </HStack>
          </Stack>
        </VStack>

        {/* Grounded product preview card */}
        <Box
          display={{ base: "none", lg: "block" }}
          bg={cardBackground}
          borderWidth="1px"
          borderColor={borderColor}
          borderRadius="2xl"
          overflow="hidden"
          boxShadow={cardShadow}
        >
          <Box position="relative" h="176px" overflow="hidden">
            <Image
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=85"
              alt="Learners collaborating on a course module"
              w="100%"
              h="100%"
              objectFit="cover"
            />
            <Box
              position="absolute"
              inset={0}
              bgGradient="linear(to-t, blackAlpha.600, transparent 60%)"
            />
            <Box
              position="absolute"
              right={3}
              bottom={3}
              display="grid"
              placeItems="center"
              w="36px"
              h="36px"
              bg={cardBackground}
              color={primaryText}
              borderRadius="lg"
              borderWidth="1px"
              borderColor={borderColor}
            >
              <Icon as={FiPlay} boxSize={4} ml="1px" />
            </Box>
          </Box>

          <Box p={5}>
            <HStack justify="space-between" align="center" mb={1}>
              <Text fontSize="xs" fontWeight="500" color={mutedText}>
                Featured path
              </Text>
              <HStack spacing={1} color={mutedText}>
                <Icon as={FiClock} boxSize={3.5} />
                <Text
                  fontSize="xs"
                  fontWeight="400"
                  sx={{ fontVariantNumeric: "tabular-nums" }}
                >
                  Self-paced
                </Text>
              </HStack>
            </HStack>

            <Text
              fontSize="md"
              fontWeight="600"
              color={primaryText}
              lineHeight="1.35"
            >
              Build your next skill
            </Text>

            <HStack mt={4} spacing={3} align="center">
              <Box
                flex={1}
                h="6px"
                borderRadius="full"
                bg={raisedSurface}
                overflow="hidden"
              >
                <Box
                  w="72%"
                  h="full"
                  bg="brand.500"
                  borderRadius="full"
                />
              </Box>
              <Text
                fontSize="xs"
                fontWeight="500"
                color={secondaryText}
                sx={{ fontVariantNumeric: "tabular-nums" }}
              >
                72%
              </Text>
            </HStack>
          </Box>
        </Box>
      </Grid>
    </Box>
  );
};

export default CourseCatalogHero;
