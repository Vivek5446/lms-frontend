"use client";

import React, { useRef } from "react";
import {
  Box,
  Center,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerFooter,
  DrawerOverlay,
  Flex,
  HStack,
  Icon,
  Text,
  useBreakpointValue,
  useColorModeValue,
} from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import DrawerLoader from "../Loader/DrawerLoader";
import { dashboardPalette } from "../../../layouts/dashboardLayout/dashboardPalette";

export interface CustomDrawerProps {
  open?: boolean;
  isOpen?: boolean;
  close?: () => void | any;
  onClose?: () => void | any;

  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  categoryTag?: React.ReactNode;
  icon?: any;
  headerActions?: React.ReactNode;

  size?: string;
  width?: any;
  placement?: "top" | "right" | "bottom" | "left";

  subHeader?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;

  loading?: boolean;

  showDivider?: boolean;
  showDragHandle?: boolean;

  contentWrapper?: React.ComponentType<any>;
  contentWrapperProps?: any;

  props?: any;
  overlayProps?: any;
  contentProps?: any;
  headerProps?: any;
  bodyProps?: any;
  footerProps?: any;
  subHeaderProps?: any;
  closeButtonProps?: any;
  finalFocusRef?: any;
}

const CustomDrawer: React.FC<CustomDrawerProps> = observer(({
  title,
  subtitle,
  categoryTag,
  icon,
  headerActions,
  open,
  isOpen,
  close,
  onClose,
  size,
  width,
  placement,
  subHeader,
  footer,
  children,
  loading = false,
  showDivider = true,
  contentWrapper,
  contentWrapperProps,
  props,
  overlayProps,
  contentProps,
  headerProps,
  bodyProps,
  footerProps,
  subHeaderProps,
  closeButtonProps,
  finalFocusRef,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);
  const isDesktop = useBreakpointValue({ base: false, md: true }, { ssr: false, fallback: "md" });

  const isDrawerOpen = Boolean(isOpen !== undefined ? isOpen : open);
  const resolvedPlacement = placement || "right";

  const overlayBg = useColorModeValue("rgba(15, 23, 42, 0.45)", "rgba(2, 6, 23, 0.75)");
  const shell = dashboardPalette.shell;
  const surface = dashboardPalette.surface;
  const surfaceAlt = dashboardPalette.surfaceAlt;
  const surfaceSoft = dashboardPalette.surfaceSoft;
  const border = dashboardPalette.border;
  const borderStrong = dashboardPalette.borderStrong;
  const text = dashboardPalette.text;
  const textMuted = dashboardPalette.textMuted;

  const sheetShadow = useColorModeValue(
    "0 28px 60px rgba(6, 95, 104, 0.16), 0 10px 24px rgba(15, 23, 42, 0.08)",
    "0 40px 72px rgba(2, 6, 23, 0.45)"
  );

  const handleCloseDrawer = () => {
    if (onClose) {
      onClose();
    } else if (close) {
      close();
    }
  };

  const getResolvedWidth = () => {
    if (width) return width;
    switch (size) {
      case "xs":
        return "340px";
      case "sm":
        return "420px";
      case "md":
        return "520px";
      case "lg":
        return "620px";
      case "xl":
        return "680px";
      case "2xl":
        return "760px";
      case "3xl":
        return "880px";
      case "full":
        return "100%";
      default:
        return "760px";
    }
  };

  const resolvedWidth = getResolvedWidth();

  const ContentContainer: any = contentWrapper || Flex;
  const containerDefaultProps = contentWrapper
    ? {
        style: {
          height: "100%",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        },
        ...contentWrapperProps,
      }
    : {
        direction: "column",
        h: "100%",
        overflow: "hidden",
        ...contentWrapperProps,
      };

  const drawerHeaderFooterBg = useColorModeValue("white", "var(--color-surface, #0B1120)");
  const closeHoverBg = useColorModeValue("red.50", "rgba(239, 68, 68, 0.15)");

  const hasHeaderContent = Boolean(
    title || subtitle || categoryTag || icon || headerActions
  );

  return (
    <Drawer
      isOpen={isDrawerOpen}
      placement={resolvedPlacement}
      onClose={handleCloseDrawer}
      size={size || (isDesktop ? "2xl" : "full")}
      finalFocusRef={finalFocusRef || drawerRef}
      trapFocus={false}
      blockScrollOnMount={false}
      preserveScrollBarGap
      {...props}
    >
      <DrawerOverlay
        bg={overlayBg}
        backdropFilter="blur(4px)"
        {...overlayProps}
      />

      <DrawerContent
        bg={shell}
        borderRadius="0px"
        borderLeftWidth={{ base: "0px", md: "1px" }}
        borderColor={border}
        boxShadow={{ base: "none", md: sheetShadow }}
        overflow="hidden"
        maxW={{ base: "100%", md: resolvedWidth }}
        w={{ base: "100%", md: resolvedWidth }}
        h="100dvh"
        maxH="100dvh"
        mt={0}
        pt={0}
        pb={0}
        ml="auto"
        display="flex"
        flexDirection="column"
        {...contentProps}
      >
        <ContentContainer {...containerDefaultProps}>
          {/* HEADER */}
          {hasHeaderContent ? (
            <Box
              px={{ base: 4, md: 6 }}
              pt={{ base: 3, md: 4 }}
              pb={{ base: 3, md: 4 }}
              borderBottomWidth={showDivider ? "1px" : "0px"}
              borderBottomColor={border}
              bg={drawerHeaderFooterBg}
              position="relative"
              flexShrink={0}
              {...headerProps}
            >
              <Flex justify="space-between" align="center" gap={3}>
                <HStack spacing={{ base: 2.5, md: 3 }} align="center" flex="1" minW={0}>
                  {icon ? (
                    <Center
                      boxSize={{ base: "38px", md: "42px" }}
                      borderRadius="12px"
                      bg="var(--color-primary-light, #F3E8FF)"
                      color="var(--color-primary, #5B21B6)"
                      border="1px solid"
                      borderColor="var(--color-primary-border, rgba(91, 33, 182, 0.28))"
                      flexShrink={0}
                    >
                      {React.isValidElement(icon) ? (
                        icon
                      ) : (
                        <Icon as={icon} boxSize={5} />
                      )}
                    </Center>
                  ) : (
                    <Box
                      w="3.5px"
                      h="20px"
                      borderRadius="full"
                      bg="var(--color-primary, #5B21B6)"
                      flexShrink={0}
                    />
                  )}

                  <Box minW={0} flex="1">
                    {categoryTag && (
                      <Text
                        fontSize="10px"
                        fontWeight="700"
                        textTransform="uppercase"
                        letterSpacing="0.08em"
                        color="var(--color-primary, #5B21B6)"
                        lineHeight="1"
                        mb={0.5}
                      >
                        {categoryTag}
                      </Text>
                    )}

                    {title &&
                      (typeof title === "string" ? (
                        <Text
                          fontSize={{ base: "md", md: "17px" }}
                          fontWeight="700"
                          letterSpacing="-0.01em"
                          color={text}
                          lineHeight="1.25"
                          noOfLines={1}
                        >
                          {title}
                        </Text>
                      ) : (
                        title
                      ))}

                    {subtitle &&
                      (typeof subtitle === "string" ? (
                        <Text
                          mt={0.5}
                          fontSize="xs"
                          color={textMuted}
                          maxW="2xl"
                          lineHeight="1.3"
                          noOfLines={{ base: 1, md: 2 }}
                        >
                          {subtitle}
                        </Text>
                      ) : (
                        subtitle
                      ))}
                  </Box>
                </HStack>

                <HStack spacing={1.5} align="center" flexShrink={0}>
                  {headerActions}
                  <DrawerCloseButton
                    position="relative"
                    top="auto"
                    right="auto"
                    m="0"
                    w="32px"
                    h="32px"
                    minW="32px"
                    borderRadius="10px"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    color={textMuted}
                    bg={surfaceAlt}
                    border="1px solid"
                    borderColor={borderStrong}
                    transition="all 0.15s ease"
                    _hover={{
                      bg: closeHoverBg,
                      color: "red.500",
                      borderColor: "red.200",
                      transform: "scale(1.05)",
                    }}
                    _active={{ transform: "scale(0.95)" }}
                    onClick={handleCloseDrawer}
                    {...closeButtonProps}
                  />
                </HStack>
              </Flex>
            </Box>
          ) : (
            <DrawerCloseButton
              position="absolute"
              top={3}
              right={3}
              zIndex={10}
              borderRadius="full"
              size="md"
              color={text}
              bg={surfaceAlt}
              _hover={{ bg: surfaceSoft }}
              onClick={handleCloseDrawer}
              {...closeButtonProps}
            />
          )}

          {/* SUBHEADER SLOT */}
          {subHeader && (
            <Box
              borderBottomWidth={showDivider ? "1px" : "0px"}
              borderBottomColor={border}
              bg={surface}
              flexShrink={0}
              {...subHeaderProps}
            >
              {subHeader}
            </Box>
          )}

          {/* BODY */}
          <DrawerBody
            px={{ base: 4, md: 5 }}
            py={{ base: 3, md: 5 }}
            bg={shell}
            overflowY="auto"
            flex="1"
            {...bodyProps}
          >
            <DrawerLoader loading={loading}>{children}</DrawerLoader>
          </DrawerBody>

          {/* FOOTER */}
          {footer && (
            <DrawerFooter
              px={{ base: 4, md: 5 }}
              pt={{ base: 3, md: 3.5 }}
              pb={{ base: "max(12px, env(safe-area-inset-bottom, 0px))", md: 3.5 }}
              borderTopWidth={showDivider ? "1px" : "0px"}
              borderTopColor={border}
              bg={drawerHeaderFooterBg}
              flexShrink={0}
              {...footerProps}
            >
              {footer}
            </DrawerFooter>
          )}
        </ContentContainer>
      </DrawerContent>
    </Drawer>
  );
});

export default CustomDrawer;
