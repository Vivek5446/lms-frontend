"use client";

import CommonDrawer from "@/app/component/common/Drawer/CommonDrawer";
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
import CustomInput from "../../../../../component/config/component/customInput/CustomInput";
import {
  DashboardFiltersValue,
  FilterOption,
} from "./types";

function FilterField({
  label,
  value,
  options,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  options: FilterOption[];
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <CustomInput
      type="select"
      name={label}
      label={label}
      value={value ? options.find((o) => o.value === value) || null : null}
      onChange={(selected: any) => onChange(selected ? selected.value : "")}
      options={options}
      placeholder={placeholder}
      isClear={true}
    />
  );
}

const batchOptions: FilterOption[] = [
  { value: "active", label: "Active" },
  { value: "upcoming", label: "Upcoming" },
  { value: "completed", label: "Completed" },
];

const activityOptions: FilterOption[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

type DashboardFiltersProps = {
  value: DashboardFiltersValue;
  companies: FilterOption[];
  roles: FilterOption[];
  courses: FilterOption[];
  isLoading: boolean;
  onChange: (next: DashboardFiltersValue) => void;
  onApply: () => void;
  onReset: () => void;
};

export function DashboardFilters({
  value,
  companies,
  roles,
  courses,
  isLoading,
  onChange,
  onApply,
  onReset,
}: DashboardFiltersProps) {
  const { isOpen, onOpen, onClose } = useDisclosure();

  const borderColor = useColorModeValue("gray.200", "gray.700");
  const headingColor = useColorModeValue("gray.900", "white");
  const triggerBg = useColorModeValue("white", "gray.750");
  const triggerHoverBg = useColorModeValue("purple.50", "whiteAlpha.100");

  const activeCount = Object.values(value).filter(Boolean).length;

  const setField = (key: keyof DashboardFiltersValue, fieldValue: string) => {
    onChange({ ...value, [key]: fieldValue });
  };

  const fields = (
    <Grid
      templateColumns={{ base: "1fr", sm: "repeat(2, minmax(0, 1fr))" }}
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
        label="From Date"
        inputVariant="outline"
        value={value.from}
        onChange={(event: any) => setField("from", event.target.value)}
      />
      <CustomInput
        type="date"
        name="to"
        label="To Date"
        inputVariant="outline"
        value={value.to}
        onChange={(event: any) => setField("to", event.target.value)}
      />
      <FilterField
        label="Company"
        value={value.companyId}
        options={companies}
        placeholder="All companies"
        onChange={(nextValue) => setField("companyId", nextValue)}
      />
      <FilterField
        label="Role"
        value={value.role}
        options={roles}
        placeholder="All roles"
        onChange={(nextValue) => setField("role", nextValue)}
      />
      <FilterField
        label="Course"
        value={value.courseId}
        options={courses}
        placeholder="All courses"
        onChange={(nextValue) => setField("courseId", nextValue)}
      />
      <FilterField
        label="Batch status"
        value={value.batchStatus}
        options={batchOptions}
        placeholder="All batches"
        onChange={(nextValue) => setField("batchStatus", nextValue)}
      />
      <FilterField
        label="User status"
        value={value.activityStatus}
        options={activityOptions}
        placeholder="All users"
        onChange={(nextValue) => setField("activityStatus", nextValue)}
      />
    </Grid>
  );

  const actions = (
    <HStack w="100%" spacing={3} justify={{ base: "space-between", md: "flex-end" }}>
      <Button
        flex={{ base: 1, md: "none" }}
        variant="outline"
        size="md"
        borderRadius="xl"
        onClick={onReset}
        isDisabled={!activeCount || isLoading}
        leftIcon={<RotateCcw size={16} />}
      >
        Reset
      </Button>
      <Button
        flex={{ base: 1, md: "none" }}
        colorScheme="purple"
        size="md"
        borderRadius="xl"
        isLoading={isLoading}
        onClick={() => {
          onApply();
          onClose();
        }}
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
          borderColor={activeCount > 0 ? "purple.400" : borderColor}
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
        borderColor={activeCount > 0 ? "purple.400" : borderColor}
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
        subtitle="Refine dashboard data"
        size="md"
        mobileMaxHeight="90dvh"
        bodyProps={{ px: { base: 4, md: 6 }, py: { base: 4, md: 5 } }}
        footer={actions}
      >
        {fields}
      </CommonDrawer>
    </>
  );
}
