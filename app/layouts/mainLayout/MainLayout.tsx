"use client";

import { Box, Flex, useColorModeValue } from "@chakra-ui/react";
import { usePathname, useRouter } from "next/navigation";
import React, { ReactNode, useEffect, useState } from "react";
import Loader from "../../component/common/Loader/Loader";
import Header from "../../layouts/mainLayout/component/Header/Header";
import stores from "../../store/stores";
import { Footer } from "./component/Footer/Footer";

interface MainLayoutProps {
  children: ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);
  const shellBg = useColorModeValue("#FFFFFF", "gray.950");

  const {
    auth: { user, sessionReady },
  } = stores;

  useEffect(() => {
    if (typeof window !== "undefined") {
      // Wait until auth is hydrated from localStorage before deciding to redirect
      if (sessionReady && !user && (pathname.startsWith("/dashboard") || pathname.startsWith("/chat"))) {
        router.replace("/login");
        return;
      }
      // Force Next.js to re-evaluate the layout tree and CSS chunks smoothly
      // This prevents the SPA routing from dropping Chakra UI/Tailwind styles
      router.refresh();
      setIsChecking(false);
    }
  }, [pathname, router, user, sessionReady]);

  if (isChecking) {
    return (
      <Flex minH="100vh" align="center" justify="center">
        <Loader />
      </Flex>
    );
  }

  const isHomePage = pathname === "/" || pathname === "/home";
  const isChatPage = pathname.startsWith("/chat");
  const hideFooter =
    isChatPage ||
    pathname.startsWith("/quiz") ||
    pathname.startsWith("/user-profile");

  return (
    <Box
      minH="100dvh"
      display="flex"
      flexDirection="column"
      position="relative"
      bg={shellBg}
      overflowX="hidden"
      pl="var(--safe-area-left, env(safe-area-inset-left, 0px))"
      pr="var(--safe-area-right, env(safe-area-inset-right, 0px))"
      transition="background-color 0.2s ease, color 0.2s ease"
    >
      <Box display={{ base: isChatPage ? "none" : "block", md: "block" }}>
        <Header />
      </Box>

      <Box
        as="main"
        flex="1"
        w="full"
        pt={{
          base: isChatPage ? "var(--safe-area-top, env(safe-area-inset-top, 0px))" : 0,
          md: 0,
        }}
        pb={{ base: isChatPage ? 0 : "64px", md: 0 }}
      >
        {children}
      </Box>

      {/* On mobile devices, footer is only shown on the home page; on desktop, shown on standard pages */}
      {!hideFooter && (
        <Box display={{ base: isHomePage ? "block" : "none", md: "block" }}>
          <Footer />
        </Box>
      )}
    </Box>
  );
};

export default MainLayout;
