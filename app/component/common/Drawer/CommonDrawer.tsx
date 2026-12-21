"use client";

import {
  Box,
  BoxProps,
  HStack,
  Icon,
  IconButton,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FiArrowLeft, FiX } from "react-icons/fi";
import DrawerLoader from "../Loader/DrawerLoader";

const MotionBox = motion(Box);

const MOBILE_MEDIA_QUERY = "(max-width: 767px)";

const DESKTOP_SIZE_WIDTH_MAP: Record<string, string> = {
  xs: "320px",
  sm: "400px",
  md: "520px",
  lg: "680px",
  xl: "860px",
  "2xl": "1080px",
  full: "100vw",
};

const DRAWER_TRANSITION = {
  duration: 0.32,
  ease: [0.32, 0.72, 0, 1] as const,
};

const OVERLAY_TRANSITION = {
  duration: 0.24,
  ease: [0.32, 0.72, 0, 1] as const,
};

export type CommonDrawerSize =
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "full"
  | (string & {});

export interface CommonDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** Preset size or custom CSS width on tablet/desktop (e.g. "md", "xl", "full", "75%") */
  size?: CommonDrawerSize;
  /** Explicit width on tablet/desktop (overrides size when provided) */
  width?: BoxProps["w"];
  /** Explicit max-width on tablet/desktop (defaults to "100vw") */
  maxWidth?: BoxProps["maxW"];
  /** Height on mobile when not full height (e.g. "80dvh", "auto") */
  mobileHeight?: BoxProps["h"];
  /** Max-height on mobile when not full height (defaults to "90dvh") */
  mobileMaxHeight?: BoxProps["maxH"];
  /** Opens full height on mobile with no top border radius */
  isFullHeight?: boolean;
  /** Top border radius on mobile when not full height (defaults to "2xl") */
  mobileTopRadius?: BoxProps["borderTopRadius"];
  /** Show drag handle pill on partial-height mobile drawer */
  showDragHandle?: boolean;
  /** Allow dragging the header/handle down on mobile to close */
  enableMobileDragToClose?: boolean;
  /** Optional built-in header title */
  title?: React.ReactNode;
  /** Optional built-in header subtitle */
  subtitle?: React.ReactNode;
  /** Optional right-side header content */
  headerRight?: React.ReactNode;
  /** Show close button in built-in header (defaults to true when title is set) */
  showCloseButton?: boolean;
  /** Optional sticky footer */
  footer?: React.ReactNode;
  /** Wrap body content with DrawerLoader */
  loading?: boolean;
  /** Close when clicking backdrop (defaults to true) */
  closeOnOverlayClick?: boolean;
  /** Close when pressing Escape (defaults to true) */
  closeOnEsc?: boolean;
  /** Portal container z-index (defaults to 1400) */
  zIndex?: number;
  /** Background color override */
  bg?: BoxProps["bg"];
  contentProps?: BoxProps;
  bodyProps?: BoxProps;
  headerProps?: BoxProps;
  footerProps?: BoxProps;
  overlayProps?: BoxProps;
}

function useIsMobileDrawer() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const mediaQuery = window.matchMedia(MOBILE_MEDIA_QUERY);
    const updateMatch = () => setIsMobile(mediaQuery.matches);

    updateMatch();
    mediaQuery.addEventListener("change", updateMatch);

    return () => {
      mediaQuery.removeEventListener("change", updateMatch);
    };
  }, []);

  return isMobile;
}

const CommonDrawer: React.FC<CommonDrawerProps> = ({
  isOpen,
  onClose,
  children,
  size = "lg",
  width,
  maxWidth = "100vw",
  mobileHeight,
  mobileMaxHeight,
  isFullHeight = false,
  mobileTopRadius = "2xl",
  showDragHandle = true,
  enableMobileDragToClose = true,
  title,
  subtitle,
  headerRight,
  showCloseButton = true,
  footer,
  loading = false,
  closeOnOverlayClick = true,
  closeOnEsc = true,
  zIndex = 1400,
  bg,
  contentProps,
  bodyProps,
  headerProps,
  footerProps,
  overlayProps,
}) => {
  const [mounted, setMounted] = useState(false);
  const isMobile = useIsMobileDrawer();
  const dragControls = useDragControls();

  const defaultBg = useColorModeValue("white", "gray.900");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const headingColor = useColorModeValue("gray.900", "white");
  const mutedColor = useColorModeValue("gray.500", "gray.400");
  const closeBtnBg = useColorModeValue("gray.100", "gray.800");
  const closeBtnColor = useColorModeValue("gray.700", "gray.200");
  const closeBtnHoverBg = useColorModeValue("gray.200", "gray.700");
  const dragPillBg = useColorModeValue("gray.300", "gray.600");
  const scrollThumbBg = useColorModeValue("#cbd5e1", "#475569");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (closeOnEsc && event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeOnEsc, isOpen, onClose]);

  if (!mounted) {
    return null;
  }

  const isFullHeightMobile = Boolean(
    isFullHeight ||
      size === "full" ||
      mobileHeight === "100%" ||
      mobileHeight === "100vh" ||
      mobileHeight === "100dvh"
  );

  const resolvedDesktopWidth =
    width ?? DESKTOP_SIZE_WIDTH_MAP[size] ?? size ?? DESKTOP_SIZE_WIDTH_MAP.lg;

  const resolvedBg = bg ?? defaultBg;
  const hasBuiltInHeader = Boolean(title || headerRight);
  const canDragMobile = isMobile && enableMobileDragToClose;

  return createPortal(
    <AnimatePresence>
      {isOpen ? (
        <Box
          position="fixed"
          inset={0}
          zIndex={zIndex}
          pointerEvents="auto"
          role="presentation"
        >
          {/* Backdrop */}
          <MotionBox
            position="absolute"
            inset={0}
            bg="blackAlpha.600"
            backdropFilter="blur(4px)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={OVERLAY_TRANSITION}
            onClick={closeOnOverlayClick ? onClose : undefined}
            {...(overlayProps as any)}
          />

          {/* Drawer Panel */}
          <MotionBox
            role="dialog"
            aria-modal="true"
            position="fixed"
            right={0}
            bottom={0}
            top={isMobile ? (isFullHeightMobile ? 0 : "auto") : 0}
            left={isMobile ? 0 : "auto"}
            w={isMobile ? "100%" : resolvedDesktopWidth}
            maxW={isMobile ? "100vw" : maxWidth}
            h={isMobile ? (isFullHeightMobile ? "100dvh" : mobileHeight ?? "auto") : "100dvh"}
            maxH={
              isMobile
                ? isFullHeightMobile
                  ? "100dvh"
                  : mobileMaxHeight ?? "90dvh"
                : "100dvh"
            }
            bg={resolvedBg}
            borderTopRadius={
              isMobile ? (isFullHeightMobile ? "none" : mobileTopRadius) : "none"
            }
            borderBottomRadius="none"
            borderLeft={!isMobile ? "1px solid" : "none"}
            borderTop={isMobile && !isFullHeightMobile ? "1px solid" : "none"}
            borderColor={borderColor}
            boxShadow="2xl"
            display="flex"
            flexDirection="column"
            overflow="hidden"
            style={{ willChange: "transform" }}
            initial={isMobile ? { y: "100%" } : { x: "100%" }}
            animate={isMobile ? { y: 0 } : { x: 0 }}
            exit={isMobile ? { y: "100%" } : { x: "100%" }}
            transition={DRAWER_TRANSITION}
            drag={canDragMobile ? "y" : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.25 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 100 || info.velocity.y > 500) {
                onClose();
              }
            }}
            {...(contentProps as any)}
          >
            {/* Mobile drag handle (only for partial-height bottom sheet) */}
            {isMobile && !isFullHeightMobile && showDragHandle ? (
              <Box
                pt={2.5}
                pb={1}
                display="flex"
                justifyContent="center"
                flexShrink={0}
                cursor="grab"
                sx={{ touchAction: "none" }}
                onPointerDown={(e) => {
                  if (canDragMobile) {
                    dragControls.start(e);
                  }
                }}
              >
                <Box w="42px" h="4px" borderRadius="full" bg={dragPillBg} />
              </Box>
            ) : null}

            {/* Optional Built-in Header */}
            {hasBuiltInHeader ? (
              <Box
                position="sticky"
                top={0}
                zIndex={10}
                bg={resolvedBg}
                borderBottomWidth="1px"
                borderColor={borderColor}
                px={{ base: 4, md: 6 }}
                pt={
                  isMobile && isFullHeightMobile
                    ? "calc(var(--safe-area-top, env(safe-area-inset-top, 0px)) + 12px)"
                    : { base: 3, md: 4 }
                }
                pb={{ base: 3, md: 4 }}
                flexShrink={0}
                onPointerDown={(e) => {
                  if (canDragMobile) {
                    dragControls.start(e);
                  }
                }}
                {...headerProps}
              >
                <HStack spacing={3} align="center" justify="space-between">
                  <HStack spacing={3} minW={0} flex={1}>
                    {showCloseButton ? (
                      <IconButton
                        aria-label="Close drawer"
                        icon={
                          <Icon
                            as={isMobile ? FiArrowLeft : FiX}
                            boxSize={4}
                          />
                        }
                        onClick={onClose}
                        borderRadius="full"
                        size="sm"
                        w="36px"
                        h="36px"
                        bg={closeBtnBg}
                        color={closeBtnColor}
                        borderWidth="1px"
                        borderColor={borderColor}
                        _hover={{ bg: closeBtnHoverBg }}
                        flexShrink={0}
                      />
                    ) : null}

                    <Box minW={0} flex={1}>
                      {typeof title === "string" ? (
                        <Text
                          fontSize={{ base: "md", md: "lg" }}
                          fontWeight="800"
                          color={headingColor}
                          lineHeight="1.2"
                          noOfLines={1}
                        >
                          {title}
                        </Text>
                      ) : (
                        title
                      )}

                      {subtitle ? (
                        typeof subtitle === "string" ? (
                          <Text
                            fontSize="xs"
                            color={mutedColor}
                            fontWeight="500"
                            mt={0.5}
                            noOfLines={1}
                          >
                            {subtitle}
                          </Text>
                        ) : (
                          subtitle
                        )
                      ) : null}
                    </Box>
                  </HStack>

                  {headerRight ? <Box flexShrink={0}>{headerRight}</Box> : null}
                </HStack>
              </Box>
            ) : null}

            {/* Scrollable Body */}
            <Box
              flex="1"
              minH={0}
              overflowY="auto"
              overscrollBehavior="contain"
              sx={{
                "&::-webkit-scrollbar": { width: "4px" },
                "&::-webkit-scrollbar-track": { background: "transparent" },
                "&::-webkit-scrollbar-thumb": {
                  background: scrollThumbBg,
                  borderRadius: "4px",
                },
              }}
              {...bodyProps}
            >
              <DrawerLoader loading={loading}>{children}</DrawerLoader>
            </Box>

            {/* Optional Sticky Footer */}
            {footer ? (
              <Box
                position="sticky"
                bottom={0}
                zIndex={10}
                bg={resolvedBg}
                borderTopWidth="1px"
                borderColor={borderColor}
                px={{ base: 4, md: 6 }}
                pt={3}
                pb={
                  isMobile
                    ? "calc(var(--safe-area-bottom, env(safe-area-inset-bottom, 0px)) + 12px)"
                    : 4
                }
                display="flex"
                alignItems="center"
                justifyContent="flex-end"
                gap={3}
                flexWrap="wrap"
                flexShrink={0}
                {...footerProps}
              >
                {footer}
              </Box>
            ) : null}
          </MotionBox>
        </Box>
      ) : null}
    </AnimatePresence>,
    document.body
  );
};

export default CommonDrawer;
