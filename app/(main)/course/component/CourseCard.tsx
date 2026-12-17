'use client';

import {
  Box,
  Badge,
  Heading,
  Text,
  Image,
  HStack,
  VStack,
  Icon,
  useColorModeValue,
  Center,
  Skeleton,
  SkeletonText,
} from '@chakra-ui/react';
import {
  FiStar,
  FiClock,
  FiUsers,
  FiTrendingUp,
  FiCode,
  FiPenTool,
  FiTarget,
  FiBookOpen,
} from 'react-icons/fi';
import type { ReactNode } from 'react';
import CourseBookmarkButton from './CourseBookmarkButton';

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

function formatCurrency(value?: number | null) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return 'Free';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numericValue);
}

interface CourseCardProps {
  course: any;
  enrolled?: boolean;
  onClick: () => void;
  primaryBadgeLabel?: string;
  secondaryBadgeLabel?: string | null;
  topRightBadge?: ReactNode;
  showBookmark?: boolean;
  isBookmarked?: boolean;
  isBookmarkLoading?: boolean;
  onToggleBookmark?: () => void;
}

const getCardIcon = (title: string = '') => {
  const lower = title.toLowerCase();
  if (lower.includes('lead')) return FiTrendingUp;
  if (lower.includes('web') || lower.includes('code') || lower.includes('dev')) return FiCode;
  if (lower.includes('design') || lower.includes('ui') || lower.includes('ux')) return FiPenTool;
  if (lower.includes('market') || lower.includes('digital')) return FiTarget;
  return FiBookOpen;
};

export const CourseCard = ({
  course,
  enrolled,
  onClick,
  topRightBadge,
  showBookmark = false,
  isBookmarked,
  isBookmarkLoading = false,
  onToggleBookmark,
}: CourseCardProps) => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const fallbackBg = useColorModeValue('gray.100', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const hoverBorderColor = useColorModeValue('gray.300', 'whiteAlpha.200');
  const hoverShadow = useColorModeValue('0 8px 24px rgba(0,0,0,0.06)', 'none');
  const textPrimary = useColorModeValue('gray.900', 'gray.50');
  const mutedText = useColorModeValue('gray.600', 'gray.300');
  const softText = useColorModeValue('gray.500', 'gray.400');
  const footerBorder = useColorModeValue('gray.100', 'whiteAlpha.100');
  const overlayBadgeBg = useColorModeValue('rgba(255,255,255,0.92)', 'rgba(20,20,21,0.88)');
  const overlayBadgeColor = useColorModeValue('gray.800', 'gray.100');
  const tagBg = useColorModeValue('gray.100', 'whiteAlpha.100');
  const tagColor = useColorModeValue('gray.700', 'gray.200');

  const FallbackIcon = getCardIcon(course?.title);
  const level = course?.taxonomy?.level || 'Beginner';
  const enrolledCount = Number(course?.metrics?.enrolledCount);
  const hasEnrolledCount = Number.isFinite(enrolledCount) && enrolledCount > 0;
  const hasDuration = Boolean(course?.duration);
  const averageRating = Number(course?.metrics?.averageRating);
  const hasRating = Number.isFinite(averageRating) && averageRating > 0;

  return (
    <Box
      role="group"
      bg={cardBg}
      borderWidth="1px"
      borderColor={borderColor}
      borderRadius="xl"
      overflow="hidden"
      display="flex"
      flexDirection="column"
      height="100%"
      w="full"
      cursor="pointer"
      onClick={onClick}
      position="relative"
      transition={`border-color 150ms ${EASE}, box-shadow 150ms ${EASE}, transform 120ms ${EASE}`}
      _hover={{
        borderColor: hoverBorderColor,
        boxShadow: hoverShadow,
      }}
      _active={{ transform: 'scale(0.99)' }}
    >
      {/* Thumbnail */}
      <Box
        position="relative"
        overflow="hidden"
        h={{ base: '140px', md: '176px' }}
        bg={course.thumbnailUrl ? undefined : fallbackBg}
        flexShrink={0}
      >
        {course.thumbnailUrl ? (
          <Image
            src={course.thumbnailUrl}
            alt={course.title}
            w="full"
            h="full"
            objectFit="cover"
            transition={`transform 300ms ${EASE}`}
            _groupHover={{ transform: 'scale(1.02)' }}
          />
        ) : (
          <Center h="full" w="full">
            <Icon as={FallbackIcon} boxSize={6} color={softText} />
          </Center>
        )}

        {/* Overlay badges */}
        <HStack position="absolute" top={3} left={3} spacing={1.5} zIndex={1}>
          <Badge
            bg={overlayBadgeBg}
            color={overlayBadgeColor}
            borderRadius="md"
            px={2}
            py={0.5}
            fontSize="xs"
            fontWeight="500"
            textTransform="none"
            borderWidth="1px"
            borderColor={borderColor}
          >
            {level}
          </Badge>
        </HStack>

        {showBookmark && onToggleBookmark ? (
          <Box position="absolute" top={3} right={3} zIndex={2}>
            <CourseBookmarkButton
              size="sm"
              isBookmarked={Boolean(isBookmarked ?? course?.isBookmarked)}
              isLoading={isBookmarkLoading}
              onToggle={onToggleBookmark}
            />
          </Box>
        ) : null}

        {topRightBadge ? (
          <Box position="absolute" top={3} right={showBookmark ? 14 : 3} zIndex={1}>
            {topRightBadge}
          </Box>
        ) : enrolled ? (
          <Badge
            position="absolute"
            top={3}
            right={showBookmark ? 14 : 3}
            zIndex={1}
            bg="brand.500"
            color="white"
            borderRadius="md"
            px={2}
            py={0.5}
            fontSize="xs"
            fontWeight="500"
            textTransform="none"
          >
            Enrolled
          </Badge>
        ) : null}
      </Box>

      {/* Content */}
      <VStack
        p={{ base: 4, md: 5 }}
        align="stretch"
        spacing={3}
        flex="1"
        justify={{ base: 'flex-start', md: 'space-between' }}
      >
        <Box>
          <HStack spacing={1.5} mb={2} flexWrap="wrap">
            {(course.taxonomy?.categories || []).slice(0, 1).map((category: string) => (
              <Badge
                key={category}
                bg={tagBg}
                color={tagColor}
                borderRadius="md"
                px={2}
                py={0.5}
                fontSize="xs"
                fontWeight="500"
                textTransform="none"
              >
                {category}
              </Badge>
            ))}
            <Badge
              bg={tagBg}
              color={tagColor}
              borderRadius="md"
              px={2}
              py={0.5}
              fontSize="xs"
              fontWeight="500"
              textTransform="none"
            >
              {level}
            </Badge>
          </HStack>

          <Heading
            fontSize={{ base: 'md', md: 'lg' }}
            mb={{ base: 1, md: 2 }}
            color={textPrimary}
            noOfLines={1}
            fontWeight="600"
            letterSpacing="0"
            transition={`color 150ms ${EASE}`}
            _groupHover={{ color: 'brand.500' }}
          >
            {course.title}
          </Heading>

          <Box display={{ base: 'none', md: 'block' }}>
            <Text fontSize="sm" color={mutedText} noOfLines={2} mb={hasEnrolledCount || hasDuration ? 3 : 0} fontWeight="400">
              {course.description?.text ||
                'Explore this course to review the curriculum, pricing, and assessments.'}
            </Text>

            {hasEnrolledCount || hasDuration ? (
              <HStack spacing={4} color={softText}>
                {hasEnrolledCount ? (
                  <HStack spacing={1.5}>
                    <Icon as={FiUsers} boxSize={3.5} />
                    <Text
                      fontSize="xs"
                      fontWeight="400"
                      sx={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {enrolledCount >= 1000
                        ? `${(enrolledCount / 1000).toFixed(1)}k`
                        : enrolledCount.toLocaleString()}
                    </Text>
                  </HStack>
                ) : null}
                {hasDuration ? (
                  <HStack spacing={1.5}>
                    <Icon as={FiClock} boxSize={3.5} />
                    <Text
                      fontSize="xs"
                      fontWeight="400"
                      sx={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {course.duration}
                    </Text>
                  </HStack>
                ) : null}
              </HStack>
            ) : null}
          </Box>
        </Box>

        {/* Footer */}
        <HStack
          justify="space-between"
          align="center"
          pt={3}
          mt={{ base: 2, md: 0 }}
          borderTopWidth="1px"
          borderColor={footerBorder}
        >
          <Text
            fontWeight="600"
            fontSize={{ base: 'sm', md: 'md' }}
            color={textPrimary}
            sx={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {formatCurrency(course.commerce?.amountInRupees)}
          </Text>

          {hasRating ? (
            <HStack spacing={1}>
              <Icon as={FiStar} color="orange.400" fill="orange.400" boxSize={3.5} />
              <Text
                fontWeight="500"
                fontSize="sm"
                color={textPrimary}
                sx={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {averageRating.toFixed(1)}
              </Text>
            </HStack>
          ) : null}
        </HStack>
      </VStack>
    </Box>
  );
};

export const CourseCardSkeleton = () => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const footerBorder = useColorModeValue('gray.100', 'whiteAlpha.100');

  return (
    <Box
      bg={cardBg}
      borderWidth="1px"
      borderColor={borderColor}
      borderRadius="xl"
      overflow="hidden"
      display="flex"
      flexDirection="column"
      height="100%"
      w="full"
    >
      <Skeleton h={{ base: '140px', md: '176px' }} />

      <VStack
        p={{ base: 4, md: 5 }}
        align="stretch"
        spacing={3}
        flex="1"
      >
        <HStack spacing={1.5}>
          <Skeleton h="20px" w="72px" borderRadius="md" />
          <Skeleton h="20px" w="80px" borderRadius="md" />
        </HStack>

        <Box>
          <Skeleton h={{ base: '20px', md: '24px' }} w="78%" mb={2} />
          <Box display={{ base: 'none', md: 'block' }}>
            <SkeletonText noOfLines={2} spacing={3} skeletonHeight={3} />
          </Box>
        </Box>

        <HStack
          justify="space-between"
          align="center"
          pt={3}
          mt="auto"
          borderTopWidth="1px"
          borderColor={footerBorder}
        >
          <Skeleton h="18px" w="72px" />
          <Skeleton h="18px" w="44px" />
        </HStack>
      </VStack>
    </Box>
  );
};
