import { keyframes } from "@emotion/react";

export interface LandingHeroSlide {
  backgroundImage: string;
  illustration: string;
  floatingTitle: string;
  floatingText: string;
  statValue: string;
  statLabel: string;
}

export interface LandingHeroProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onExplore: () => void;
  heroImageSrc?: string;
  backgroundImageSrc?: string;
  backgroundImages?: string[];
  totalCourses?: number | string;
  transitionInterval?: number;
  slides?: LandingHeroSlide[];
}

export interface HeroSceneContent {
  title: string;
  description: string;
  statValue: string;
  statLabel: string;
}


export const floatImage = keyframes`
  0%, 100% {
    transform: translate3d(0, 0, 0) rotate(-1deg);
  }

  50% {
    transform: translate3d(0, -10px, 0) rotate(1deg);
  }
`;

export const floatCard = keyframes`
  0%, 100% {
    transform: translate3d(0, 0, 0);
  }

  50% {
    transform: translate3d(0, -8px, 0);
  }
`;

export const floatCardReverse = keyframes`
  0%, 100% {
    transform: translate3d(0, 0, 0) rotate(1deg);
  }

  50% {
    transform: translate3d(0, 7px, 0) rotate(-1deg);
  }
`;

export const pulseGlow = keyframes`
  0%, 100% {
    opacity: 0.18;
    transform: scale(1);
  }

  50% {
    opacity: 0.3;
    transform: scale(1.15);
  }
`;

export const rotateRing = keyframes`
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
`;

export const reverseRotateRing = keyframes`
  from {
    transform: rotate(360deg);
  }

  to {
    transform: rotate(0deg);
  }
`;

export const shimmer = keyframes`
  0% {
    transform: translateX(-170%) skewX(-18deg);
  }

  100% {
    transform: translateX(280%) skewX(-18deg);
  }
`;

export const morphShape = keyframes`
  0%, 100% {
    border-radius: 44% 56% 48% 52% / 48% 44% 56% 52%;
    transform: rotate(0deg) scale(1);
  }

  33% {
    border-radius: 56% 44% 58% 42% / 42% 58% 44% 56%;
    transform: rotate(1.5deg) scale(1.015);
  }

  66% {
    border-radius: 48% 52% 42% 58% / 58% 42% 55% 45%;
    transform: rotate(-1deg) scale(0.99);
  }
`;

export const movingGlow = keyframes`
  0%, 100% {
    transform: translate3d(0, 0, 0) scale(1);
  }

  50% {
    transform: translate3d(-18px, 13px, 0) scale(1.14);
  }
`;

export const orbitDot = keyframes`
  from {
    transform: rotate(0deg) translateX(145px) rotate(0deg);
  }

  to {
    transform: rotate(360deg) translateX(145px) rotate(-360deg);
  }
`;

export const pulseDot = keyframes`
  0%, 100% {
    opacity: 0.65;
    transform: scale(1);
  }

  50% {
    opacity: 1;
    transform: scale(1.3);
  }
`;

export const DEFAULT_BACKGROUNDS = [
  "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1800&q=85",
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1800&q=85",
  "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1800&q=85",
];