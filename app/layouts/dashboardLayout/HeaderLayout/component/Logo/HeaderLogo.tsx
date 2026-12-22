"use client";

import { Avatar, Box, Flex, IconButton, Text, useBreakpointValue, useColorModeValue, useTheme } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useRouter } from "next/navigation";
import { BiLeftArrowAlt, BiRightArrowAlt } from "react-icons/bi";
import { dashboard } from "../../../../../config/utils/routes";
import stores from "../../../../../store/stores";
import SearchBar from "../HeaderNavbar/SearchBar/SearchBar";

const HeaderLogo = observer(() => {
  const router = useRouter();
  const theme = useTheme();
  const isLargerThanXl = useBreakpointValue({ xl: true }) ?? false;
  const isMobile = useBreakpointValue({ base: true, md: false }) ?? false;
  const isSidebarHidden = useBreakpointValue({ base: true, lg: false }) ?? false;
  const brandTitleColor = useColorModeValue("gray.800", "white");

  const {
    auth: { user },
    layout: { fullScreenMode, openDashSidebarFun, isCallapse },
  } = stores;

  const brandScale = (theme.colors?.brand || {}) as Record<number, string>;
  const companyName = user?.companyDetails?.company_name ?? "Dashboard";
  const logoUrl = user?.companyDetails?.logo?.url;

  return (
    <Flex
      flex={{ base: "0 0 auto", xl: 1 }}
      minW={0}
      alignItems="center"
      gap={{ base: 2, md: 3 }}
    >
      {isSidebarHidden && (
        <Flex
          as="button"
          type="button"
          onClick={() => router.push(dashboard.home)}
          align="center"
          gap={2}
          minW={0}
          flexShrink={0}
          aria-label="Go to dashboard home"
        >
          <Avatar
            size="sm"
            name={companyName}
            src={logoUrl}
            borderRadius="lg"
            bg={brandScale[500] || "#4F46E5"}
            color="white"
            fontWeight="bold"
          />
          <Box minW={0} textAlign="left" display={{ base: "none", sm: "block", lg: "none" }}>
            <Text
              fontSize="sm"
              fontWeight="600"
              color={brandTitleColor}
              noOfLines={1}
              maxW={{ sm: "140px" }}
            >
              {companyName}
            </Text>
          </Box>
        </Flex>
      )}

      {isLargerThanXl && (
        <Flex alignItems="center" flexShrink={0}>
          {/* Sidebar collapse/expand toggle */}
          <IconButton
            aria-label="Toggle sidebar"
            icon={
              isCallapse ? (
                <BiRightArrowAlt fontSize={20} />
              ) : (
                <BiLeftArrowAlt fontSize={20} />
              )
            }
            onClick={() => openDashSidebarFun()}
            isRound
            bg="gray.700"
            color="white"
            fontSize="lg"
            w={{ xl: "38px", "2xl": "40px" }}
            h={{ xl: "38px", "2xl": "40px" }}
            minW={{ xl: "38px", "2xl": "40px" }}
            _hover={{ bg: "blue.500", transform: "scale(1.05)" }}
            _active={{ bg: "blue.600", transform: "scale(0.97)" }}
            transition="all 0.2s ease"
            sx={{ marginRight: "0.75rem", marginTop: "2px" }}
          />

          {/* Fullscreen toggle — kept hidden as per original */}
          <IconButton
            aria-label="open the drawer button"
            icon={
              fullScreenMode ? (
                <BiRightArrowAlt fontSize={20} />
              ) : (
                <BiLeftArrowAlt fontSize={20} />
              )
            }
            onClick={() => openDashSidebarFun()}
            isRound
            bg="gray.700"
            color="white"
            fontSize="xl"
            w="40px"
            h="40px"
            minW="40px"
            _hover={{ bg: "blue.500", transform: "scale(1.05)" }}
            _active={{ bg: "blue.600", transform: "scale(0.97)" }}
            transition="all 0.2s ease"
            sx={{ marginRight: "1rem", marginTop: "2px" }}
            display="none"
          />
        </Flex>
      )}
      {!isMobile && <SearchBar />}
    </Flex>
  );
});

export default HeaderLogo;
