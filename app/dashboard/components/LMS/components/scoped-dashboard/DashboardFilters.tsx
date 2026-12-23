"use client";

import CommonDrawer from "@/app/component/common/Drawer/CommonDrawer";
import CustomInput from "@/app/component/config/component/customInput/CustomInput";
import {
  Badge,
  Box,
  Button,
  Grid,
  HStack,
  IconButton,
  useColorModeValue,
  useDisclosure,
} from "@chakra-ui/react";
import { Filter, RotateCcw } from "lucide-react";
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

  const headingColor = useColorModeValue("gray.900", "white");
  const triggerBg = useColorModeValue("white", "gray.750");
  const triggerBorder = useColorModeValue("gray.200", "whiteAlpha.200");
  const triggerHoverBg = useColorModeValue("purple.50", "whiteAlpha.100");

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
          fontWeight: "500",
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
      <Box position="relative" display={{ base: "inline-flex", md: "none" }} flexShrink={0}>
        <IconButton
          aria-label={activeCount > 0 ? `Filters (${activeCount} active)` : "Filters"}
          icon={<Filter size={15} />}
          size="sm"
          h="34px"
          w="34px"
          variant="outline"
          borderRadius="lg"
          bg={triggerBg}
          borderColor={activeCount > 0 ? "purple.400" : triggerBorder}
          color={activeCount > 0 ? "purple.600" : headingColor}
          _hover={{ bg: triggerHoverBg }}
          onClick={onOpen}
        />
        {activeCount > 0 && (
          <Badge
            position="absolute"
            top="-4px"
            right="-4px"
            colorScheme="purple"
            variant="solid"
            borderRadius="full"
            fontSize="9px"
            minW="16px"
            h="16px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            px={1}
            pointerEvents="none"
          >
            {activeCount}
          </Badge>
        )}
      </Box>

      <Button
        display={{ base: "none", md: "inline-flex" }}
        size="sm"
        h="36px"
        px={3.5}
        variant="outline"
        borderRadius="xl"
        bg={triggerBg}
        borderColor={activeCount > 0 ? "purple.400" : triggerBorder}
        color={activeCount > 0 ? "purple.600" : headingColor}
        _hover={{ bg: triggerHoverBg }}
        leftIcon={<Filter size={14} />}
        onClick={onOpen}
        fontSize="xs"
        fontWeight="500"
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

      <CommonDrawer
        isOpen={isOpen}
        onClose={onClose}
        title="Filters"
        subtitle="Refine dashboard metrics"
        size="md"
        isFullHeight
        bodyProps={{ px: { base: 4, md: 6 }, py: { base: 4, md: 5 } }}
        footer={actions}
      >
        {fields}
      </CommonDrawer>
    </>
  );
}
