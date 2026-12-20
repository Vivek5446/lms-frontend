"use client";

import {
  Box,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerOverlay,
  HStack,
  Icon,
  IconButton,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import React from "react";
import { FiArrowLeft } from "react-icons/fi";

export interface MobileBottomDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  isFullScreen?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export default function MobileBottomDrawer({
  isOpen,
  onClose,
  title,
  subtitle,
  isFullScreen = false,
  children,
  footer,
}: MobileBottomDrawerProps) {
  const bg = useColorModeValue("white", "gray.900");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const headingColor = useColorModeValue("gray.900", "white");
  const mutedColor = useColorModeValue("gray.500", "gray.400");
  const closeBtnBg = useColorModeValue("gray.100", "gray.800");
  const closeBtnColor = useColorModeValue("gray.700", "gray.200");
  const closeBtnHoverBg = useColorModeValue("gray.200", "gray.700");

  return (
    <Drawer
      isOpen={isOpen}
      placement="bottom"
      onClose={onClose}
      size={isFullScreen ? "full" : "md"}
    >
      <DrawerOverlay bg="blackAlpha.600" backdropFilter="blur(4px)" />
      <DrawerContent
        bg={bg}
        borderTopRadius={isFullScreen ? "none" : "2xl"}
        h={isFullScreen ? "100dvh" : "auto"}
        maxH={isFullScreen ? "100dvh" : "85dvh"}
        borderTop={isFullScreen ? "none" : "1px solid"}
        borderColor={borderColor}
        display="flex"
        flexDirection="column"
        overflow="hidden"
      >
        <Box
          position="sticky"
          top={0}
          zIndex={10}
          bg={bg}
          borderBottomWidth="1px"
          borderColor={borderColor}
          px={4}
          pt="calc(var(--safe-area-top, env(safe-area-inset-top, 0px)) + 12px)"
          pb={3}
          flexShrink={0}
        >
          <HStack spacing={3} align="center">
            <IconButton
              aria-label="Close drawer"
              icon={<Icon as={FiArrowLeft} boxSize={4} />}
              onClick={onClose}
              borderRadius="full"
              size="sm"
              w="34px"
              h="34px"
              bg={closeBtnBg}
              color={closeBtnColor}
              borderWidth="1px"
              borderColor={borderColor}
              _hover={{ bg: closeBtnHoverBg }}
              flexShrink={0}
            />
            <Box minW={0} flex={1}>
              <Text
                fontSize="md"
                fontWeight="800"
                color={headingColor}
                lineHeight="1.2"
                noOfLines={1}
              >
                {title}
              </Text>
              {subtitle ? (
                <Text
                  fontSize="xs"
                  color={mutedColor}
                  fontWeight="500"
                  mt={0.5}
                  noOfLines={1}
                >
                  {subtitle}
                </Text>
              ) : null}
            </Box>
          </HStack>
        </Box>

        <DrawerBody
          px={4}
          py={3}
          overflowY="auto"
          flex={1}
          pb={footer ? 4 : "calc(var(--safe-area-bottom, env(safe-area-inset-bottom, 0px)) + 16px)"}
        >
          {children}
        </DrawerBody>

        {footer ? (
          <Box
            position="sticky"
            bottom={0}
            zIndex={10}
            bg={bg}
            borderTopWidth="1px"
            borderColor={borderColor}
            px={4}
            pt={3}
            pb="calc(var(--safe-area-bottom, env(safe-area-inset-bottom, 0px)) + 12px)"
            flexShrink={0}
          >
            {footer}
          </Box>
        ) : null}
      </DrawerContent>
    </Drawer>
  );
}
