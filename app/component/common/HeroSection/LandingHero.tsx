"use client";

import {
  Box,
  Button,
  Circle,
  Flex,
  Grid,
  Heading,
  HStack,
  Icon,
  Image,
  Input,
  SimpleGrid,
  Text,
  useColorModeValue,
  usePrefersReducedMotion,
} from "@chakra-ui/react";
import React, { KeyboardEvent, useEffect, useMemo, useState } from "react";
import {
  FiArrowRight,
  FiAward,
  FiBookOpen,
  FiCheckCircle,
  FiClock,
  FiSearch,
  FiStar,
  FiTrendingUp,
} from "react-icons/fi";
import {
  DEFAULT_BACKGROUNDS,
  floatCard,
  floatCardReverse,
  floatImage,
  HeroSceneContent,
  LandingHeroProps,
  pulseDot,
} from "./constant";

const HERO_SCENES: HeroSceneContent[] = [
  { title: "Keep going", description: "Small steps every day", statValue: "120+ courses", statLabel: "Discover something new" },
  { title: "Learn your way", description: "Flexible and self-paced", statValue: "Learn anywhere", statLabel: "Continue on any device" },
  { title: "Build real skills", description: "Grow with every lesson", statValue: "Track progress", statLabel: "Move closer to your goals" },
];

const FEATURES = [
  { icon: FiClock, title: "Your pace", color: "orange" },
  { icon: FiAward, title: "Real skills", color: "purple" },
  { icon: FiCheckCircle, title: "Track progress", color: "green" },
];

// Space reserved for the app's fixed bottom navigation on phones. Set to "0px" if there is none.
const MOBILE_NAV_HEIGHT = "92px";

const DISPLAY_FONT = "'Fredoka', var(--chakra-fonts-heading)";

const LandingHero: React.FC<LandingHeroProps> = ({
  searchQuery,
  onSearchChange,
  onExplore,
  heroImageSrc = "/images/heroimg-Photoroom.png",
  backgroundImageSrc = DEFAULT_BACKGROUNDS[0],
  backgroundImages,
  totalCourses = "120+",
  transitionInterval = 7000,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const [step, setStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const backgrounds = useMemo(() => {
    const provided = (backgroundImages ?? []).filter(Boolean);
    const list = provided.length ? provided : [backgroundImageSrc, ...DEFAULT_BACKGROUNDS];
    return Array.from(new Set(list));
  }, [backgroundImageSrc, backgroundImages]);

  const active = step % backgrounds.length;
  const scene = HERO_SCENES[active % HERO_SCENES.length];

  const mobileBg = useColorModeValue(
    "linear-gradient(180deg, #F8FAFF 0%, #DCE8FF 24%, #F4F7FF 55%, #E3EDFF 100%)",
    "linear-gradient(180deg, #171923 0%, #1A2240 30%, #171923 100%)",
  );
  const waveColor = useColorModeValue("#BCD3FF", "#2A3A66");
  const sectionBg = useColorModeValue("#F3F8FF", "gray.900");
  const overlay = useColorModeValue(
    "linear-gradient(100deg, rgba(243,248,255,0.97) 35%, rgba(243,248,255,0.72) 100%)",
    "linear-gradient(100deg, rgba(23,25,35,0.97) 35%, rgba(23,25,35,0.78) 100%)",
  );
  const heading = useColorModeValue("gray.800", "white");
  const body = useColorModeValue("gray.600", "gray.300");
  const cardBg = useColorModeValue("white", "gray.800");
  const border = useColorModeValue("blackAlpha.100", "whiteAlpha.200");
  const accent = useColorModeValue("brand.600", "brand.300");
  const blobBg = useColorModeValue("brand.100", "whiteAlpha.100");
  const dotBg = useColorModeValue("blackAlpha.300", "whiteAlpha.400");

  useEffect(() => {
    if (reducedMotion || isPaused || backgrounds.length <= 1) return;
    const timer = window.setInterval(() => setStep((s) => s + 1), transitionInterval);
    return () => window.clearInterval(timer);
  }, [reducedMotion, isPaused, backgrounds.length, transitionInterval]);

  const animate = (value: string) => (reducedMotion ? undefined : value);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") onExplore();
  };

  // Tilted "sticker" cards that float over the artwork
  const stickers = [
    { icon: FiTrendingUp, scheme: "green", title: scene.title, text: scene.description, pos: { top: { base: "4px", lg: "24px" }, right: "0" }, tilt: "3deg", anim: `${floatCard} 6s ease-in-out infinite` },
    { icon: FiBookOpen, scheme: "orange", title: active === 0 ? `${totalCourses} courses` : scene.statValue, text: scene.statLabel, pos: { bottom: { base: "16%", lg: "28px" }, left: "0" }, tilt: "-3deg", anim: `${floatCardReverse} 7s ease-in-out infinite` },
  ];

  return (
    <Box
      as="section"
      position="relative"
      overflow="hidden"
      isolation="isolate"
      display="flex"
      flexDirection="column"
      justifyContent="center"
      minH={{ base: "calc(100svh - 70px)", md: "auto" }}
      pb={{ base: MOBILE_NAV_HEIGHT, md: 0 }}
      bg={sectionBg}
      borderBottomWidth="1px"
      borderColor={border}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      {backgrounds.map((src, index) => (
        <Image
          key={src}
          src={src}
          alt=""
          aria-hidden="true"
          display={{ base: "none", md: "block" }}
          position="absolute"
          inset={0}
          w="100%"
          h="100%"
          objectFit="cover"
          zIndex={-2}
          opacity={index === active ? 0.5 : 0}
          transform={index === active ? "scale(1.06)" : "scale(1)"}
          transition={reducedMotion ? "none" : "opacity 1.2s ease, transform 8s ease-out"}
        />
      ))}
      <Box position="absolute" inset={0} zIndex={-1} bg={{ base: mobileBg, md: overlay }} />

      {/* Soft waves behind the lower half (phones) */}
      <Box as="svg" viewBox="0 0 400 140" preserveAspectRatio="none" display={{ base: "block", md: "none" }} position="absolute" left={0} bottom={0} w="100%" h="190px" zIndex={-1} color={waveColor} aria-hidden="true">
        <path d="M0 40 C70 10 130 75 220 62 C300 50 340 15 400 30 V140 H0Z" fill="currentColor" opacity="0.45" />
        <path d="M0 78 C90 48 170 108 260 92 C330 80 370 62 400 70 V140 H0Z" fill="currentColor" opacity="0.55" />
      </Box>

      {/* Playful confetti shapes */}
      <Circle position="absolute" display={{ base: "none", md: "block" }} top="18px" right="7%" size="34px" bg="yellow.300" animation={animate(`${floatCard} 5s ease-in-out infinite`)} aria-hidden="true" />
      <Box position="absolute" bottom="22px" left="3%" w="18px" h="18px" borderRadius="5px" bg="pink.300" transform="rotate(18deg)" display={{ base: "none", md: "block" }} aria-hidden="true" />
      <Circle position="absolute" top="42px" left="47%" size="16px" borderWidth="4px" borderColor="teal.300" display={{ base: "none", md: "block" }} animation={animate(`${floatCardReverse} 6s ease-in-out infinite`)} aria-hidden="true" />

      <Grid
        w="full"
        maxW="1280px"
        mx="auto"
        flex={{ base: 1, md: "initial" }}
        alignContent="center"
        px={{ base: 4, md: 8, xl: 12 }}
        py={{ base: 3, md: 10 }}
        minH={{ lg: "500px" }}
        templateColumns={{ base: "1fr", lg: "minmax(0, 1fr) 440px" }}
        gap={{ base: 4, lg: 10 }}
        alignItems="center"
      >
        <Flex direction="column" align={{ base: "center", lg: "flex-start" }} textAlign={{ base: "center", lg: "left" }} minW={0} order={{ base: 2, lg: 1 }}>
          <Heading
            as="h1"
            color={heading}
            fontFamily={DISPLAY_FONT}
            fontWeight="700"
            fontSize={{ base: "clamp(2rem, 9.6vw, 2.75rem)", md: "5xl", xl: "6xl" }}
            lineHeight="1.1"
            letterSpacing="-0.02em"
          >
            Learn today.
            <Box as="span" display="block">
              Grow into{" "}
              <Box as="span" position="relative" display={{ base: "table", lg: "inline-block" }} mx={{ base: "auto", lg: 0 }} color={accent}>
                what&apos;s next.
                {/* Hand-drawn crayon underline */}
                <Box as="svg" viewBox="0 0 200 14" preserveAspectRatio="none" position="absolute" left={0} bottom="-8px" w="100%" h="12px" color="yellow.400" aria-hidden="true">
                  <path d="M4 10 Q 100 3 196 8" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                </Box>
              </Box>
            </Box>
          </Heading>

          <Text mt={{ base: 3.5, md: 4 }} px={{ base: 3, md: 0 }} color={body} fontSize={{ base: "sm", md: "lg" }} lineHeight="1.65" maxW="520px">
            Discover useful courses, build your skills and learn around your own schedule.
          </Text>

          <Flex
            mt={{ base: 4, md: 6 }}
            w="full"
            maxW="580px"
            p={{ base: 2, md: 1.5 }}
            gap={2}
            align="center"
            bg={cardBg}
            borderWidth="2px"
            borderColor={{ base: "whiteAlpha.700", md: border }}
            borderRadius="full"
            boxShadow="0 10px 30px rgba(30, 64, 175, 0.12)"
            _focusWithin={{ borderColor: "brand.400" }}
          >
            <Icon as={FiSearch} ml={3} color={accent} flexShrink={0} />
            <Input
              variant="unstyled"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="What will you learn?"
              aria-label="Search courses"
              fontSize={{base:"sm",md:"16px"}}
              color={heading}
              minW={0}
            />
            <Button
              colorScheme="brand"
              borderRadius="full"
              h={{base:"36px",md:"44px"}}
              minW="44px"
              px={{ base: 0, sm: 6 }}
              flexShrink={0}
              onClick={onExplore}
              aria-label="Explore courses"
              _hover={{ transform: reducedMotion ? undefined : "scale(1.04)" }}
              _active={{ transform: "scale(0.97)" }}
            >
              <Text as="span" display={{ base: "none", sm: "inline" }} mr={2}>Explore</Text>
              <FiArrowRight />
            </Button>
          </Flex>

          <SimpleGrid columns={3} spacing={{ base: 0, md: 3 }} mt={{ base: 4, md: 5 }} w="full" maxW="580px" bg={{ base: cardBg, md: "transparent" }} borderRadius="2xl" py={{ base: 2.5, md: 0 }} boxShadow={{ base: "0 6px 18px rgba(30, 64, 175, 0.08)", md: "none" }}>
            {FEATURES.map((f, i) => (
              <Flex
                key={f.title}
                direction={{ base: "column", md: "row" }}
                align="center"
                justify="center"
                gap={{ base: 1, md: 2 }}
                p={{ base: 0, md: 3 }}
                bg={{ base: "transparent", md: cardBg }}
                borderRadius={{ base: "none", md: "2xl" }}
                borderBottomWidth={{ base: 0, md: "4px" }}
                borderLeftWidth={{ base: i ? "1px" : 0, md: 0 }}
                borderColor={{ base: border, md: `${f.color}.200` }}
                transition="transform 0.2s ease"
                _hover={{ transform: reducedMotion ? undefined : "translateY(-4px) rotate(-1deg)" }}
              >
                <Circle size={{ base: "36px", md: "30px" }} bg={`${f.color}.100`} color={`${f.color}.600`} flexShrink={0}>
                  <Icon as={f.icon} />
                </Circle>
                <Text color={heading} fontSize={{ base: "xs", md: "sm" }} fontWeight="700" textAlign="center">
                  {f.title}
                </Text>
              </Flex>
            ))}
          </SimpleGrid>
        </Flex>

        {/* Artwork: compact on phones, hidden on very short screens */}
        <Box
          order={{ base: 1, lg: 2 }}
          position="relative"
          h={{ base: "clamp(170px, 24svh, 250px)", md: "260px", lg: "410px" }}
          sx={{ "@media (max-width: 61.99em) and (max-height: 600px)": { display: "none" } }}
        >
          <Box
            position="absolute"
            top="50%"
            left="50%"
            transform="translate(-50%, -50%)"
            w={{ base: "min(72vw, 31svh)", md: "240px", lg: "340px" }}
            h={{ base: "min(72vw, 31svh)", md: "220px", lg: "320px" }}
            borderRadius={{ base: "full", md: "46% 54% 60% 40% / 50% 45% 55% 50%" }}
            bg={blobBg}
          />
          <Flex position="relative" h="100%" align="center" justify="center" animation={animate(`${floatImage} 7s ease-in-out infinite`)}>
            <Image src={heroImageSrc} alt="Graduation cap on a stack of books" maxW="90%" maxH="100%" objectFit="contain" filter="drop-shadow(0 16px 20px rgba(0,0,0,0.18))" />
          </Flex>

          <Box as="svg" viewBox="0 0 40 36" display={{ base: "block", md: "none" }} position="absolute" top="0" left="22%" w="38px" h="34px" color="yellow.400" aria-hidden="true">
            <path d="M4 28 L13 32 M12 12 L21 24 M29 4 L32 17" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </Box>

          {stickers.map((s) => (
            <Box key={s.scheme} position="absolute" zIndex={1} {...s.pos} animation={animate(s.anim)}>
              <HStack spacing={{ base: 1.5, lg: 3 }} p={{ base: 1.5, lg: 3 }} pr={{ base: 3, lg: 3 }} w={{ base: "auto", lg: "195px" }} bg={cardBg} borderRadius="2xl" borderWidth="1px" borderColor={border} boxShadow="lg" transform={`rotate(${s.tilt})`}>
                <Circle size={{ base: "26px", lg: "38px" }} bg={`${s.scheme}.100`} color={`${s.scheme}.600`} flexShrink={0}>
                  <Icon as={s.icon} />
                </Circle>
                <Box minW={0}>
                  <Text color={heading} fontSize={{ base: "11px", lg: "sm" }} fontWeight="800" lineHeight="1.25">{s.title}</Text>
                  <Text display={{ base: "none", lg: "block" }} color={body} fontSize="11px">{s.text}</Text>
                </Box>
              </HStack>
            </Box>
          ))}

          <Circle position="absolute" display={{ base: "none", md: "flex" }} top="18%" left="12%" size={{ base: "28px", lg: "40px" }} bg="yellow.300" color="orange.600" animation={animate(`${floatCard} 5s ease-in-out infinite`)} aria-hidden="true">
            <Icon as={FiStar} fill="currentColor" />
          </Circle>
          <Circle position="absolute" right="14%" bottom="16%" size="14px" display={{ base: "none", md: "block" }} bg="pink.400" animation={animate(`${pulseDot} 2.5s ease-in-out infinite`)} aria-hidden="true" />
        </Box>
      </Grid>

      {backgrounds.length > 1 && (
        <HStack display={{ base: "none", md: "flex" }} justify="center" spacing={0} pb="calc(8px + env(safe-area-inset-bottom, 0px))" mt={{ lg: -8 }} position="relative">
          {backgrounds.map((src, index) => (
            <Flex key={src} as="button" type="button" h="24px" minW="24px" px={1} align="center" justify="center" aria-label={`Show background ${index + 1}`} aria-current={index === active} onClick={() => setStep(index)}>
              <Box w={index === active ? "22px" : "8px"} h="8px" borderRadius="full" bg={index === active ? "brand.500" : dotBg} transition="width 0.3s ease" />
            </Flex>
          ))}
        </HStack>
      )}
    </Box>
  );
};

export default LandingHero;