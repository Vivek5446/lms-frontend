"use client";

import {
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Icon,
  IconButton,
  Text,
  Tooltip,
  useColorModeValue,
} from "@chakra-ui/react";
import { FiArrowLeft, FiPlus, FiUpload, FiUserPlus } from "react-icons/fi";

type Props = {
  onOpenBulk: () => void;
  onOpenCreate: () => void;
  borderColor: string;
  muted: string;
  canOpenBulk?: boolean;
  canOpenCreate?: boolean;
  totalUsers?: number;
  activeUsers?: number;
};

const UsersHeader = ({
  onOpenBulk,
  onOpenCreate,
  borderColor,
  muted,
  canOpenBulk = true,
  canOpenCreate = true,
}: Props) => {
  const cardBg = useColorModeValue("white", "gray.800");
  const titleColor = useColorModeValue("gray.900", "white");
  const backBg = useColorModeValue("gray.50", "whiteAlpha.100");
  const backHoverBg = useColorModeValue("gray.100", "whiteAlpha.200");
  const backColor = useColorModeValue("gray.600", "gray.300");
  const outlineBg = useColorModeValue("white", "whiteAlpha.50");
  const outlineHoverBg = useColorModeValue("gray.50", "whiteAlpha.100");
  const outlineColor = useColorModeValue("gray.700", "gray.100");

  return (
    <Box
      bg={cardBg}
      borderWidth="1px"
      borderColor={borderColor}
      borderRadius={{ base: "xl", md: "2xl" }}
      px={{ base: 2, md: 4 }}
      py={{ base: 2, md: 3 }}
      boxShadow="xs"
    >
      <Flex
        direction="row"
        justify="space-between"
        align="center"
        gap={{ base: 2, sm: 4 }}
      >
        <HStack spacing={{ base: 2.5, md: 3 }} align="center" minW={0}>
          <IconButton
            aria-label="Go back"
            icon={<FiArrowLeft size={16} />}
            onClick={() => window.history.back()}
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
              fontWeight="700"
              color={titleColor}
              letterSpacing="-0.01em"
              lineHeight="1.2"
              noOfLines={1}
            >
              Users
            </Heading>
            <Text
              display={{ base: "none", sm: "block" }}
              fontSize="13px"
              color={muted}
              mt={0.5}
              noOfLines={1}
            >
              Manage team members, roles, and onboarding
            </Text>
          </Box>
        </HStack>

        {(canOpenBulk || canOpenCreate) && (
          <HStack spacing={2} flexShrink={0}>
            {canOpenBulk && (
              <>
                <Tooltip label="Excel Upload" hasArrow>
                  <IconButton
                    display={{ base: "inline-flex", sm: "none" }}
                    aria-label="Excel Upload"
                    icon={<Icon as={FiUpload} boxSize={4} />}
                    onClick={onOpenBulk}
                    size="sm"
                    // w="34px"
                    // h="34px"
                    borderRadius="lg"
                    variant="outline"
                    borderColor={borderColor}
                    bg={outlineBg}
                    color={outlineColor}
                    _hover={{ bg: outlineHoverBg }}
                  />
                </Tooltip>
                <Button
                  display={{ base: "none", sm: "inline-flex" }}
                  leftIcon={<Icon as={FiUpload} boxSize={3.5} />}
                  variant="outline"
                  onClick={onOpenBulk}
                  size="sm"
                  h="38px"
                  px={4}
                  borderRadius="lg"
                  borderColor={borderColor}
                  bg={outlineBg}
                  color={outlineColor}
                  fontWeight="600"
                  fontSize="sm"
                  _hover={{ bg: outlineHoverBg }}
                >
                  Excel Upload
                </Button>
              </>
            )}

            {canOpenCreate && (
              <>
                <Tooltip label="Add User" hasArrow>
                  <IconButton
                    display={{ base: "inline-flex", sm: "none" }}
                    aria-label="Add User"
                    icon={<Icon as={FiPlus} boxSize={4} />}
                    onClick={onOpenCreate}
                    size="sm"
                    // w="34px"
                    // h="34px"
                    borderRadius="lg"
                    bg="#4F46E5"
                    color="white"
                    _hover={{ bg: "#4338CA" }}
                    _active={{ bg: "#3730A3" }}
                    boxShadow="xs"
                  />
                </Tooltip>
                <Button
                  display={{ base: "none", sm: "inline-flex" }}
                  leftIcon={<Icon as={FiUserPlus} boxSize={3.5} />}
                  onClick={onOpenCreate}
                  // size="md"
                  // h="38px"
                  // px={4}
                  borderRadius="xl"
                  bg="#4F46E5"
                  color="white"
                  fontWeight="600"
                  fontSize="sm"
                  _hover={{ bg: "#4338CA" }}
                  _active={{ bg: "#3730A3" }}
                  boxShadow="xs"
                >
                  Add User
                </Button>
              </>
            )}
          </HStack>
        )}
      </Flex>
    </Box>
  );
};

export default UsersHeader;
