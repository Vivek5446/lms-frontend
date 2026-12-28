"use client";

import { motion } from "framer-motion";
import {
  Box,
  Flex,
  HStack,
  Progress,
  Text,
  useColorModeValue,
  useToken,
} from "@chakra-ui/react";
import {
  Check,
  CreditCard,
  Eye,
  FileText,
  LayoutTemplate,
  Send,
  TrendingUp,
} from "lucide-react";

const STEPS = [
  { label: "Basic Info", icon: FileText },
  { label: "Structure", icon: LayoutTemplate },
  { label: "Progress", icon: TrendingUp },
  { label: "Pricing", icon: CreditCard },
  { label: "Preview", icon: Eye },
  { label: "Publish", icon: Send },
];

interface CourseStepperProps {
  currentStep: number;
  onStepClick: (step: number) => void;
  completedSteps: Set<number>;
  /** 0–100: how much of the current step is filled in */
  stepProgress?: number;
}

const BUBBLE = 46;
const STROKE = 3;
const GAP = 3;
const SVG_SIZE = BUBBLE + 2 * (GAP + STROKE);
const OFFSET = -(GAP + STROKE);
const RADIUS = BUBBLE / 2 + GAP + STROKE / 2;

function ProgressRing({ progress = 0, color }: { progress?: number; color: string }) {
  const circumference = 2 * Math.PI * RADIUS;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <svg
      width={SVG_SIZE}
      height={SVG_SIZE}
      style={{
        position: "absolute",
        top: OFFSET,
        left: OFFSET,
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      {progress > 0 && (
        <circle
          cx={SVG_SIZE / 2}
          cy={SVG_SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={STROKE}
        />
      )}
      <motion.circle
        cx={SVG_SIZE / 2}
        cy={SVG_SIZE / 2}
        r={RADIUS}
        fill="none"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeDasharray={circumference}
        animate={{ strokeDashoffset: dashOffset }}
        initial={{ strokeDashoffset: circumference }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        style={{
          transformOrigin: `${SVG_SIZE / 2}px ${SVG_SIZE / 2}px`,
          rotate: "-90deg",
        }}
      />
    </svg>
  );
}

export function CourseStepper({
  currentStep,
  onStepClick,
  completedSteps,
  stepProgress = 0,
}: CourseStepperProps) {
  const [brand500] = useToken("colors", ["brand.500"]);
  const activeColor = brand500 || "#3B82F6";

  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const mutedText = useColorModeValue("gray.500", "gray.400");
  const titleText = useColorModeValue("gray.800", "white");
  const inactiveBubbleBg = useColorModeValue("#F3F4F6", "#374151");
  const inactiveBorder = useColorModeValue("#E5E7EB", "#4B5563");
  const trackBg = useColorModeValue("#E5E7EB", "#374151");

  const activeStep = STEPS[currentStep] || STEPS[0];
  const ActiveIcon = activeStep.icon;
  const overallPercent = Math.round(((currentStep + 1) / STEPS.length) * 100);

  return (
    <>
      {/* Mobile compact stepper */}
      <Box
        display={{ base: "block", md: "none" }}
        bg={cardBg}
        border="1px solid"
        borderColor={borderColor}
        borderRadius="xl"
        p={3}
        mb={4}
      >
        <Flex align="center" justify="space-between" gap={2} mb={2.5}>
          <HStack spacing={2.5} minW={0}>
            <Flex
              w="32px"
              h="32px"
              borderRadius="lg"
              bg="brand.50"
              color="brand.600"
              align="center"
              justify="center"
              flexShrink={0}
            >
              <ActiveIcon size={16} />
            </Flex>
            <Box minW={0}>
              <Text fontSize="xs" color={mutedText} lineHeight="1.2">
                Step {currentStep + 1} of {STEPS.length}
              </Text>
              <Text fontSize="sm" fontWeight="600" color={titleText} noOfLines={1}>
                {activeStep.label}
              </Text>
            </Box>
          </HStack>

          <HStack spacing={1.5} flexShrink={0}>
            {STEPS.map((step, i) => {
              const isCompleted = completedSteps.has(i);
              const isCurrent = i === currentStep;
              return (
                <Box
                  key={step.label}
                  as="button"
                  type="button"
                  onClick={() => onStepClick(i)}
                  aria-label={`Go to ${step.label}`}
                  w={isCurrent ? "22px" : "18px"}
                  h="18px"
                  borderRadius="full"
                  bg={isCurrent || isCompleted ? "brand.500" : "gray.100"}
                  color={isCurrent || isCompleted ? "white" : "gray.500"}
                  fontSize="10px"
                  fontWeight="600"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  transition="all 0.2s"
                >
                  {isCompleted ? <Check size={10} strokeWidth={2.5} /> : i + 1}
                </Box>
              );
            })}
          </HStack>
        </Flex>

        <Progress
          value={overallPercent}
          size="xs"
          colorScheme="brand"
          borderRadius="full"
        />
      </Box>

      {/* Desktop stepper */}
      <Flex
        display={{ base: "none", md: "flex" }}
        direction="row"
        align="flex-start"
        w="full"
        mb={8}
        pt={3}
        pb={2}
      >
        {STEPS.map((step, i) => {
          const isCompleted = completedSteps.has(i);
          const isCurrent = i === currentStep;
          const Icon = step.icon;

          return (
            <Flex
              key={step.label}
              direction="row"
              align="center"
              flex={1}
              minW={0}
            >
              <Flex
                direction="column"
                align="center"
                gap={2}
                flexShrink={0}
              >
                <button
                  type="button"
                  onClick={() => onStepClick(i)}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                    position: "relative",
                    width: BUBBLE,
                    height: BUBBLE,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "visible",
                  }}
                >
                  {isCurrent && stepProgress > 0 && (
                    <ProgressRing progress={stepProgress} color={activeColor} />
                  )}

                  <motion.div
                    animate={{ scale: isCurrent ? 1.05 : 1 }}
                    transition={{ duration: 0.2 }}
                    style={{
                      width: BUBBLE,
                      height: BUBBLE,
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: isCurrent || isCompleted ? activeColor : inactiveBubbleBg,
                      border: isCurrent || isCompleted ? "none" : `1.5px solid ${inactiveBorder}`,
                      boxShadow: "0 1px 3px rgba(0,0,0,0.07)",
                      flexShrink: 0,
                      color: "white",
                    }}
                  >
                    {isCompleted ? (
                      <Check size={18} strokeWidth={2.5} color="white" />
                    ) : (
                      <Icon
                        size={18}
                        strokeWidth={1.75}
                        color={isCurrent || isCompleted ? "white" : "#9CA3AF"}
                      />
                    )}
                  </motion.div>
                </button>

                <Text
                  fontSize="xs"
                  fontWeight={isCurrent ? "600" : "500"}
                  textAlign="center"
                  whiteSpace="nowrap"
                  color={isCurrent || isCompleted ? "brand.600" : mutedText}
                >
                  {step.label}
                </Text>
              </Flex>

              {i < STEPS.length - 1 && (
                <Box
                  flex={1}
                  h="2px"
                  mx={2}
                  mt="-20px"
                  bg={trackBg}
                  position="relative"
                  borderRadius="full"
                  overflow="hidden"
                >
                  <motion.div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      height: "100%",
                      background: activeColor,
                      borderRadius: 2,
                    }}
                    animate={{
                      width: isCompleted ? "100%" : isCurrent ? "50%" : "0%",
                    }}
                    transition={{ duration: 0.3 }}
                  />
                </Box>
              )}
            </Flex>
          );
        })}
      </Flex>
    </>
  );
}
