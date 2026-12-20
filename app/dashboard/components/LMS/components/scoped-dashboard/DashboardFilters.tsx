"use client";

import CustomInput from "@/app/component/config/component/customInput/CustomInput";
import {
  Badge,
  Box,
  Button,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerOverlay,
  Grid,
  HStack,
  IconButton,
  Text,
  useBreakpointValue,
  useColorModeValue,
  useDisclosure,
} from "@chakra-ui/react";
import { ArrowLeft, Filter, RotateCcw } from "lucide-react";
import {
  DashboardOption,
  ScopedDashboardFilters,
  ScopedDashboardSummary,
} from "./types";

type DashboardFiltersProps = {
  role: "admin" | "departmenthead";
  value: ScopedDashboardFilters;
  options: ScopedDashboardSummary["filterOptions"];
  isLoading: boolean;
  onChange: (next: ScopedDashboardFilters) => void;
  onApply: () => void;
  onClear: () => void;
};

const batchOptions: DashboardOption[] = [
  { value: "active", label: "Active" },
  { value: "upcoming", label: "Upcoming" },
  { value: "completed", label: "Completed" },
];

const completionOptions: DashboardOption[] = [
  { value: "completed", label: "Completed" },
  { value: "in_progress", label: "In progress" },
  { value: "not_started", label: "Not started" },
  { value: "pending", label: "Pending" },
];

const activityOptions: DashboardOption[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

type FilterFieldProps = {
  label: string;
  value: string;
  options: DashboardOption[];
  placeholder: string;
  onChange: (value: string) => void;
};

function FilterField({
  label,
  value,
  options,
  placeholder,
  onChange,
}: FilterFieldProps) {
  return (
    <CustomInput
      type="select"
      name={label}
      label={label}
      value={
        value
          ? options.find((option) => option.value === value) || null
          : null
      }
      onChange={(selected: DashboardOption | null) =>
        onChange(selected?.value || "")
      }
      options={options}
      placeholder={placeholder}
      isClear
    />
  );
}

export function DashboardFilters({
  role,
  value,
  options,
  isLoading,
  onChange,
  onApply,
  onClear,
}: DashboardFiltersProps) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const drawerPlacement = useBreakpointValue<"bottom" | "right">({
    base: "bottom",
    md: "right",
  }) ?? "bottom";
  const drawerSize = useBreakpointValue({
    base: "full",
    md: "md",
  }) ?? "full";

  const panelBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "whiteAlpha.200");
  const headingColor = useColorModeValue("gray.900", "white");
  const mutedColor = useColorModeValue("gray.500", "gray.400");
  const triggerBg = useColorModeValue("white", "gray.750");
  const triggerBorder = useColorModeValue("gray.200", "whiteAlpha.200");
  const triggerHoverBg = useColorModeValue("purple.50", "whiteAlpha.100");
  const closeBtnBg = useColorModeValue("gray.100", "gray.750");
  const closeBtnColor = useColorModeValue("gray.700", "gray.200");
  const closeBtnBorder = useColorModeValue("gray.200", "gray.600");
  const closeBtnHoverBg = useColorModeValue("gray.200", "gray.700");

  const activeCount = Object.values(value).filter(Boolean).length;

  const update = (
    key: keyof ScopedDashboardFilters,
    nextValue: string
  ) => {
    onChange({
      ...value,
      [key]: nextValue,
    });
  };

  const handleApply = () => {
    onApply();
    onClose();
  };

  const handleClear = () => {
    onClear();
  };

  const fields = (
    <Grid
      templateColumns={{
        base: "1fr",
        sm: "repeat(2, minmax(0, 1fr))",
      }}
      gap={3}
      sx={{
        "& label": {
          fontSize: "12px",
          fontWeight: "700",
        },
      }}
    >
      <CustomInput
        type="date"
        name="from"
        label="From date"
        inputVariant="outline"
        value={value.from}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
          update("from", event.target.value)
        }
      />

      <CustomInput
        type="date"
        name="to"
        label="To date"
        inputVariant="outline"
        value={value.to}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
          update("to", event.target.value)
        }
      />

      {role === "admin" ? (
        <>
          <FilterField
            label="Department"
            value={value.departmentId}
            options={options?.departments || []}
            placeholder="All departments"
            onChange={(nextValue) =>
              update("departmentId", nextValue)
            }
          />

          <FilterField
            label="Role"
            value={value.role}
            options={options?.roles || []}
            placeholder="All roles"
            onChange={(nextValue) => update("role", nextValue)}
          />
        </>
      ) : null}

      <FilterField
        label="Learner"
        value={value.userId}
        options={options?.users || []}
        placeholder="All learners"
        onChange={(nextValue) => update("userId", nextValue)}
      />

      <FilterField
        label="Course"
        value={value.courseId}
        options={options?.courses || []}
        placeholder="All courses"
        onChange={(nextValue) => update("courseId", nextValue)}
      />

      <FilterField
        label="Batch"
        value={value.batchStatus}
        options={batchOptions}
        placeholder="All batch states"
        onChange={(nextValue) =>
          update("batchStatus", nextValue)
        }
      />

      <FilterField
        label="Completion"
        value={value.completionStatus}
        options={completionOptions}
        placeholder="All completion states"
        onChange={(nextValue) =>
          update("completionStatus", nextValue)
        }
      />

      <FilterField
        label="Account status"
        value={value.activityStatus}
        options={activityOptions}
        placeholder="All accounts"
        onChange={(nextValue) =>
          update("activityStatus", nextValue)
        }
      />
    </Grid>
  );

  const actions = (
    <HStack w="100%" spacing={3} justify={{ base: "space-between", md: "flex-end" }}>
      <Button
        flex={{ base: 1, md: "none" }}
        variant="outline"
        size={{ base: "md", md: "md" }}
        borderRadius="xl"
        onClick={handleClear}
        isDisabled={!activeCount || isLoading}
        leftIcon={<RotateCcw size={16} />}
      >
        Clear
      </Button>
      <Button
        flex={{ base: 1, md: "none" }}
        colorScheme="purple"
        size={{ base: "md", md: "md" }}
        borderRadius="xl"
        isLoading={isLoading}
        loadingText="Applying"
        onClick={handleApply}
        boxShadow="0 4px 14px 0 rgba(98, 105, 255, 0.32)"
      >
        Apply filters
      </Button>
    </HStack>
  );

  return (
    <>
      <Button
        size="sm"
        h={{ base: "32px", md: "36px" }}
        px={{ base: 2.5, md: 3.5 }}
        variant="outline"
        borderRadius="full"
        bg={triggerBg}
        borderColor={activeCount > 0 ? "purple.400" : triggerBorder}
        color={activeCount > 0 ? "purple.600" : headingColor}
        _hover={{ bg: triggerHoverBg }}
        leftIcon={<Filter size={14} />}
        onClick={onOpen}
        fontSize="xs"
        fontWeight="700"
        flexShrink={0}
      >
        Filters
        {activeCount > 0 && (
          <Badge
            ml={1.5}
            colorScheme="purple"
            variant="solid"
            borderRadius="full"
            fontSize="10px"
            px={1.5}
          >
            {activeCount}
          </Badge>
        )}
      </Button>

      <Drawer
        isOpen={isOpen}
        placement={drawerPlacement}
        onClose={onClose}
        size={drawerSize}
      >
        <DrawerOverlay bg="blackAlpha.600" backdropFilter="blur(4px)" />
        <DrawerContent
          borderTopRadius={{ base: "2xl", md: "none" }}
          maxH={{ base: "90vh", md: "100vh" }}
          bg={panelBg}
        >
          <Box
            position="sticky"
            top={0}
            zIndex={10}
            bg={panelBg}
            borderBottomWidth="1px"
            borderColor={borderColor}
            px={{ base: 4, md: 6 }}
            py={{ base: 3.5, md: 5 }}
          >
            <HStack spacing={3} align="center">
              <IconButton
                aria-label="Close filters"
                icon={<ArrowLeft size={16} />}
                onClick={onClose}
                variant="solid"
                borderRadius="full"
                w="34px"
                h="34px"
                bg={closeBtnBg}
                color={closeBtnColor}
                border="1px solid"
                borderColor={closeBtnBorder}
                _hover={{ bg: closeBtnHoverBg }}
              />
              <Box>
                <Text fontSize={{ base: "md", md: "lg" }} fontWeight="800" color={headingColor}>
                  Filters
                </Text>
                <Text fontSize="xs" color={mutedColor} fontWeight="500">
                  Refine dashboard metrics
                </Text>
              </Box>
            </HStack>
          </Box>

          <DrawerBody px={{ base: 4, md: 6 }} py={{ base: 4, md: 5 }} overflowY="auto">
            {fields}
          </DrawerBody>

          <Box
            position="sticky"
            bottom={0}
            zIndex={10}
            bg={panelBg}
            borderTopWidth="1px"
            borderColor={borderColor}
            px={{ base: 4, md: 6 }}
            py={{ base: 3, md: 4 }}
          >
            {actions}
          </Box>
        </DrawerContent>
      </Drawer>
    </>
  );
}
