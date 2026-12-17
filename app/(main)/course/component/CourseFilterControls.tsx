"use client";

import {
  Box,
  Button,
  Flex,
  Grid,
  HStack,
  Icon,
  Input,
  InputGroup,
  InputLeftElement,
  Text,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import React, { useState } from "react";
import {
  FiCheck,
  FiChevronDown,
  FiChevronUp,
  FiDollarSign,
  FiSearch,
  FiStar,
  FiTrendingUp,
} from "react-icons/fi";
import { CatalogSort, PricingFilter } from "../page";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const hiddenScrollbarCss = {
  scrollbarWidth: "none" as const,
  msOverflowStyle: "none" as const,
  "&::-webkit-scrollbar": { display: "none" },
};

interface CourseFilterControlsProps {
  showSearch: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  pricingFilter: PricingFilter;
  setPricingFilter: (filter: PricingFilter) => void;
  categoryFilter: string;
  setCategoryFilter: (category: string) => void;
  languageFilter: string;
  setLanguageFilter: (language: string) => void;
  sortBy: CatalogSort;
  setSortBy: (sort: CatalogSort) => void;
  availableCategories: string[];
  availableLanguages: string[];
  softText: string;
  borderColor: string;
  searchInputStyles: any;
}

export const CourseFilterControls: React.FC<CourseFilterControlsProps> = ({
  showSearch,
  searchQuery,
  setSearchQuery,
  pricingFilter,
  setPricingFilter,
  categoryFilter,
  setCategoryFilter,
  languageFilter,
  setLanguageFilter,
  sortBy,
  setSortBy,
  availableCategories,
  availableLanguages,
  softText,
  borderColor,
  searchInputStyles,
}) => {
  const [showAllCategories, setShowAllCategories] = useState(false);
  const INITIAL_CATEGORY_LIMIT = 8;

  const headingColor = useColorModeValue("gray.900", "gray.50");
  const secondaryText = useColorModeValue("gray.600", "gray.300");
  const hoverBg = useColorModeValue("gray.50", "whiteAlpha.100");
  const hoverBorder = useColorModeValue("gray.300", "whiteAlpha.300");
  const inactiveBorder = useColorModeValue("gray.200", "whiteAlpha.200");
  const activeSortText = useColorModeValue("whiteAlpha.900", "whiteAlpha.900");

  const visibleCategories = showAllCategories
    ? availableCategories
    : availableCategories.slice(0, INITIAL_CATEGORY_LIMIT);

  const hasMoreCategories = availableCategories.length > INITIAL_CATEGORY_LIMIT;

  const sortOptions = [
    {
      value: "popularity" as CatalogSort,
      label: "Community picks",
      description: "Most popular courses",
      icon: FiTrendingUp,
    },
    {
      value: "highest_rated" as CatalogSort,
      label: "Top rated",
      description: "Highest learner ratings",
      icon: FiStar,
    },
    {
      value: "price_asc" as CatalogSort,
      label: "Lowest price",
      description: "Affordable options first",
      icon: FiDollarSign,
    },
    {
      value: "price_desc" as CatalogSort,
      label: "Highest price",
      description: "Premium options first",
      icon: FiDollarSign,
    },
  ];

  return (
    <VStack align="stretch" spacing={6}>
      {showSearch ? (
        <Box>
          <HStack justify="space-between" mb={2} align="center">
            <Text fontSize="sm" fontWeight="600" color={headingColor}>
              Find a course
            </Text>
            {(pricingFilter !== "all" ||
              categoryFilter !== "all" ||
              languageFilter !== "all" ||
              searchQuery !== "" ||
              sortBy !== "popularity") && (
              <Button
                variant="ghost"
                size="xs"
                colorScheme="brand"
                h="24px"
                px={2}
                borderRadius="md"
                fontSize="xs"
                fontWeight="500"
                onClick={() => {
                  setPricingFilter("all");
                  setCategoryFilter("all");
                  setLanguageFilter("all");
                  setSearchQuery("");
                  setSortBy("popularity");
                }}
              >
                Reset all
              </Button>
            )}
          </HStack>
          <InputGroup>
            <InputLeftElement h="40px" pointerEvents="none">
              <Icon as={FiSearch} boxSize={4} color={softText} />
            </InputLeftElement>
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search"
              h="40px"
              borderRadius="lg"
              pl={10}
              {...searchInputStyles}
            />
          </InputGroup>
        </Box>
      ) : null}

      <Box>
        <Box mb={2}>
          <Text fontSize="sm" fontWeight="600" color={headingColor} lineHeight="1.2">
            Pricing
          </Text>
          <Text fontSize="xs" color={softText} fontWeight="400" mt={0.5}>
            Choose what suits you
          </Text>
        </Box>

        <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap={2}>
          {[
            { value: "all" as PricingFilter, label: "All" },
            { value: "free" as PricingFilter, label: "Free" },
            { value: "paid" as PricingFilter, label: "Paid" },
          ].map((option) => {
            const isActive = pricingFilter === option.value;

            return (
              <Button
                key={option.value}
                h="36px"
                px={2}
                size="sm"
                borderRadius="lg"
                variant={isActive ? "solid" : "outline"}
                bg={isActive ? "brand.500" : "transparent"}
                color={isActive ? "white" : secondaryText}
                borderColor={isActive ? "brand.500" : inactiveBorder}
                fontSize="xs"
                fontWeight="500"
                onClick={() => setPricingFilter(option.value)}
                transition={`background-color 150ms ${EASE}, border-color 150ms ${EASE}, transform 120ms ${EASE}`}
                _hover={{
                  bg: isActive ? "brand.600" : hoverBg,
                  borderColor: isActive ? "brand.600" : hoverBorder,
                }}
                _active={{ transform: "scale(0.98)" }}
              >
                {option.label}
              </Button>
            );
          })}
        </Grid>
      </Box>

      <Box>
        <Box mb={2}>
          <Text fontSize="sm" fontWeight="600" color={headingColor} lineHeight="1.2">
            Categories
          </Text>
          <Text fontSize="xs" color={softText} fontWeight="400" mt={0.5}>
            Pick an area to explore
          </Text>
        </Box>

        <Flex gap={2} flexWrap="wrap" pr={1} css={hiddenScrollbarCss}>
          {visibleCategories.map((category) => {
            const isActive = categoryFilter === category;

            return (
              <Button
                key={category}
                size="xs"
                h="32px"
                px={3}
                fontSize="xs"
                fontWeight="500"
                maxW="100%"
                borderRadius="lg"
                variant={isActive ? "solid" : "outline"}
                bg={isActive ? "brand.500" : "transparent"}
                color={isActive ? "white" : secondaryText}
                borderColor={isActive ? "brand.500" : inactiveBorder}
                onClick={() => setCategoryFilter(category)}
                transition={`background-color 150ms ${EASE}, border-color 150ms ${EASE}, transform 120ms ${EASE}`}
                _hover={{
                  bg: isActive ? "brand.600" : hoverBg,
                  borderColor: isActive ? "brand.600" : hoverBorder,
                }}
                _active={{ transform: "scale(0.98)" }}
              >
                <Text as="span" noOfLines={1}>
                  {category === "all" ? "All topics" : category}
                </Text>
              </Button>
            );
          })}
        </Flex>

        {hasMoreCategories && (
          <Button
            size="xs"
            variant="ghost"
            colorScheme="brand"
            fontSize="xs"
            fontWeight="500"
            onClick={() => setShowAllCategories((prev) => !prev)}
            rightIcon={showAllCategories ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
            mt={2}
            px={2}
            h="28px"
            borderRadius="md"
          >
            {showAllCategories
              ? "Show less"
              : `Show more (${availableCategories.length - INITIAL_CATEGORY_LIMIT})`}
          </Button>
        )}
      </Box>

      <Box>
        <Box mb={2}>
          <Text fontSize="sm" fontWeight="600" color={headingColor} lineHeight="1.2">
            Language
          </Text>
          <Text fontSize="xs" color={softText} fontWeight="400" mt={0.5}>
            Learn in your preferred language
          </Text>
        </Box>

        <Flex
          gap={2}
          flexWrap="wrap"
          maxH="120px"
          overflowY="auto"
          pr={1}
          css={hiddenScrollbarCss}
        >
          {availableLanguages.map((language) => {
            const isActive = languageFilter === language;

            return (
              <Button
                key={language}
                size="xs"
                h="32px"
                px={3}
                maxW="100%"
                borderRadius="lg"
                variant={isActive ? "solid" : "outline"}
                bg={isActive ? "brand.500" : "transparent"}
                color={isActive ? "white" : secondaryText}
                borderColor={isActive ? "brand.500" : inactiveBorder}
                fontSize="xs"
                fontWeight="500"
                onClick={() => setLanguageFilter(language)}
                transition={`background-color 150ms ${EASE}, border-color 150ms ${EASE}, transform 120ms ${EASE}`}
                _hover={{
                  bg: isActive ? "brand.600" : hoverBg,
                  borderColor: isActive ? "brand.600" : hoverBorder,
                }}
                _active={{ transform: "scale(0.98)" }}
              >
                <Text as="span" noOfLines={1}>
                  {language === "all" ? "Every language" : language}
                </Text>
              </Button>
            );
          })}
        </Flex>
      </Box>

      <Box>
        <Box mb={2}>
          <Text fontSize="sm" fontWeight="600" color={headingColor} lineHeight="1.2">
            Sort by
          </Text>
          <Text fontSize="xs" color={softText} fontWeight="400" mt={0.5}>
            Order results
          </Text>
        </Box>

        <VStack align="stretch" spacing={2}>
          {sortOptions.map((option) => {
            const isActive = sortBy === option.value;

            return (
              <Button
                key={option.value}
                h="auto"
                minH="48px"
                py={2}
                px={3}
                justifyContent="flex-start"
                textAlign="left"
                borderRadius="lg"
                variant={isActive ? "solid" : "outline"}
                bg={isActive ? "brand.500" : "transparent"}
                color={isActive ? "white" : headingColor}
                borderColor={isActive ? "brand.500" : inactiveBorder}
                onClick={() => setSortBy(option.value)}
                transition={`background-color 150ms ${EASE}, border-color 150ms ${EASE}, transform 120ms ${EASE}`}
                _hover={{
                  bg: isActive ? "brand.600" : hoverBg,
                  borderColor: isActive ? "brand.600" : hoverBorder,
                }}
                _active={{ transform: "scale(0.98)" }}
              >
                <Icon
                  as={option.icon}
                  boxSize={4}
                  flexShrink={0}
                  color={isActive ? "white" : softText}
                />

                <Box ml={3} minW={0} flex="1">
                  <Text fontSize="xs" fontWeight="500" lineHeight="1.25">
                    {option.label}
                  </Text>
                  <Text
                    mt={0.5}
                    fontSize="xs"
                    color={isActive ? activeSortText : softText}
                    fontWeight="400"
                    lineHeight="1.25"
                  >
                    {option.description}
                  </Text>
                </Box>

                <Box
                  w="16px"
                  h="16px"
                  ml={2}
                  flexShrink={0}
                  display="grid"
                  placeItems="center"
                  borderRadius="full"
                  bg={isActive ? "white" : "transparent"}
                  color="brand.500"
                  borderWidth="1px"
                  borderColor={isActive ? "white" : borderColor}
                >
                  {isActive ? <Icon as={FiCheck} boxSize={2.5} /> : null}
                </Box>
              </Button>
            );
          })}
        </VStack>
      </Box>
    </VStack>
  );
};
