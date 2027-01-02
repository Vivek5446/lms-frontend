'use client';

import { useEffect, useRef, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { Box, Spinner, useBreakpointValue, useColorModeValue, useMediaQuery, useTheme } from '@chakra-ui/react';
import styled from 'styled-components';
import stores from '../../store/stores';
import SidebarLayout from './SidebarLayout/SidebarLayout';
import HeaderLayout from './HeaderLayout/HeaderLayout';
import { headerHeight, mediumSidebarWidth, sidebarWidth } from '../../component/config/utils/variable';
import ThemeChangeContainer from '../../component/common/ThemeChangeContainer/ThemeChangeContainer';
import PageLoader from '../../component/common/Loader/PageLoader';
import DashboardBottomNav from './MobileBottomNav/DashboardBottomNav';
import { dashboardPalette } from './dashboardPalette';

const DashboardLayout = observer(({ children }: { children: React.ReactNode }) => {
  const {
    auth: { user },
    layout: { fullScreenMode, mediumScreenMode, isCallapse, openDashSidebarFun, openMobileSideDrawer, setOpenMobileSideDrawer },
  } = stores;
  const theme = useTheme();
  const [hasMounted, setHasMounted] = useState(false);

  const [sizeStatus] = useMediaQuery(`(max-width: ${theme.breakpoints.xl})`);
  const isMobile = useBreakpointValue({ base: true, lg: false }) ?? false;
  const sidebarRef = useRef<HTMLDivElement | null>(null);

  const bgHeaderDark = `linear-gradient(180deg, rgba(11, 17, 32, 0.97) 0%, rgba(11, 17, 32, 0.92) 100%)`;
  const bgHeaderLight = `linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(255, 255, 255, 0.92) 100%)`;
  const bgHeader = useColorModeValue(bgHeaderLight, bgHeaderDark);

  const borderColor = useColorModeValue('rgba(15, 23, 42, 0.07)', dashboardPalette.border);
  const textColor = useColorModeValue('gray.800', dashboardPalette.text);
  const pageBg = useColorModeValue('#FFFFFF', dashboardPalette.page);

  const closeDrawerModel = () => {
    setOpenMobileSideDrawer(false);
  };

  const handleSidebarItemClick = (item: any) => {
    if (!item.children || item.url) {
      localStorage.setItem('activeComponentName', item.id);
    }
  };

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (isMobile || isCallapse) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        openDashSidebarFun(true);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobile, isCallapse, openDashSidebarFun]);

  if (!hasMounted) {
    return (
      <PageLoader loading={true}>
        <Spinner />
      </PageLoader>
    );
  }

  const sidebarOffset = isMobile ? '0px' : isCallapse ? mediumSidebarWidth : sidebarWidth;

  return user ? (
    <Box bg={pageBg} minH="100vh">
      <MainContainer $isMobile={isMobile}>
        <Box ref={sidebarRef}>
          <SidebarLayout
            onItemClick={handleSidebarItemClick}
            isCollapsed={isCallapse}
            onLeafItemClick={handleSidebarItemClick}
            openMobileSideDrawer={openMobileSideDrawer}
            setOpenMobileSideDrawer={closeDrawerModel}
          />
        </Box>
        <Container $sidebarOffset={sidebarOffset}>
          <HeaderContainer
            $isMobile={isMobile}
            $bgHeader={bgHeader}
            $borderColor={borderColor}
            $sidebarOffset={sidebarOffset}
          >
            <HeaderLayout />
          </HeaderContainer>
          <ContentContainer
            $isMobile={isMobile}
            $textColor={textColor}
            $sizeStatus={sizeStatus}
            className={
              fullScreenMode ? 'fullscreen' : mediumScreenMode ? 'mediumScreen' : ''
            }
          >
            {children}
          </ContentContainer>
        </Container>
      </MainContainer>
      <ThemeChangeContainer />
      <DashboardBottomNav />
    </Box>
  ) : (
    <PageLoader loading={true}>
      <Spinner />
    </PageLoader>
  );
});

export default DashboardLayout;

const MainContainer = styled.div<{ $isMobile: boolean }>`
  display: flex;
  transition: all 0.3s ease-in-out;
  overflow: hidden;
  min-height: 100vh;
  background: transparent;
`;

const Container = styled.div<{ $sidebarOffset: string }>`
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease-in-out;
  min-height: 100vh;
  width: ${({ $sidebarOffset }) => `calc(100% - ${$sidebarOffset})`};
  margin-left: ${({ $sidebarOffset }) => $sidebarOffset};
`;

const HeaderContainer = styled.div<{
  $isMobile: boolean;
  $bgHeader: string;
  $borderColor: string;
  $sidebarOffset: string;
}>`
  z-index: 950;
  height: calc(${({ $isMobile }) => ($isMobile ? '52px' : headerHeight)} + var(--safe-area-top, env(safe-area-inset-top, 0px)));
  padding-top: var(--safe-area-top, env(safe-area-inset-top, 0px));
  box-sizing: border-box;
  position: fixed;
  top: 0;
  right: 0;
  background: ${(props) => props.$bgHeader};
  backdrop-filter: blur(14px);
  border-bottom: 1px solid ${(props) => props.$borderColor};
  left: ${({ $sidebarOffset }) => $sidebarOffset};
  transition: all 0.3s ease-in-out;
`;

const ContentContainer = styled.div<{
  $isMobile: boolean;
  $textColor: string;
  $sizeStatus: boolean;
}>`
  padding: 8px 12px;
  padding-bottom: ${({ $isMobile }) =>
    $isMobile
      ? 'calc(84px + var(--safe-area-bottom, env(safe-area-inset-bottom, 0px)))'
      : '16px'};
  width: 100%;
  overflow-x: clip;
  overflow-y: visible;
  min-height: calc(100vh - ${({ $isMobile }) => ($isMobile ? '52px' : headerHeight)} - var(--safe-area-top, env(safe-area-inset-top, 0px)));
  transition: all 0.3s ease-in-out;
  margin-top: calc(${({ $isMobile }) => ($isMobile ? '52px' : headerHeight)} + var(--safe-area-top, env(safe-area-inset-top, 0px)));
  color: ${(props) => props.$textColor};
  background: transparent;

  @media (min-width: 480px) {
    padding: 8px 16px;
    padding-bottom: ${({ $isMobile }) =>
      $isMobile
        ? 'calc(84px + var(--safe-area-bottom, env(safe-area-inset-bottom, 0px)))'
        : '16px'};
  }

  @media (min-width: 768px) {
    padding: 12px 20px;
    padding-bottom: ${({ $isMobile }) =>
      $isMobile
        ? 'calc(84px + var(--safe-area-bottom, env(safe-area-inset-bottom, 0px)))'
        : '20px'};
  }

  @media (max-width: 1023px) {
    padding-bottom: calc(84px + var(--safe-area-bottom, env(safe-area-inset-bottom, 0px)));
  }
`;
