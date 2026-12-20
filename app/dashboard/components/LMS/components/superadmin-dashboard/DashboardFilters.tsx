"use client";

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
  const drawerPlacement = useBreakpointValue<"bottom" | "right">({
    base: "bottom",
    md: "right",
  }) ?? "bottom";
  const drawerSize = useBreakpointValue({
    base: "full",
    md: "md",
  }) ?? "full";

  const bg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const headingColor = useColorModeValue("gray.900", "white");
  const mutedColor = useColorModeValue("gray.600", "gray.400");
  const triggerBg = useColorModeValue("white", "gray.750");
  const triggerHoverBg = useColorModeValue("purple.50", "whiteAlpha.100");
  const closeBtnBg = useColorModeValue("gray.100", "gray.750");
  const closeBtnColor = useColorModeValue("gray.700", "gray.200");
  const closeBtnBorder = useColorModeValue("gray.200", "gray.600");
  const closeBtnHoverBg = useColorModeValue("gray.200", "gray.700");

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
          fontWeight: "700",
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
      <Button
        size="sm"
        h={{ base: "32px", md: "36px" }}
        px={{ base: 2.5, md: 3.5 }}
        variant="outline"
        borderRadius="full"
        bg={triggerBg}
        borderColor={activeCount > 0 ? "purple.400" : borderColor}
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
          bg={bg}
        >
          <Box
            position="sticky"
            top={0}
            zIndex={10}
            bg={bg}
            borderBottomWidth="1px"
            borderColor={borderColor}
            px={{ base: 4, md: 6 }}
            py={{ base: 3.5, md: 5 }}
          >
            <HStack spacing={3} align="center">
              <IconButton
                aria-label="Close"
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
                flexShrink={0}
              />
              <Box>
                <Text fontSize={{ base: "md", md: "lg" }} fontWeight="800" color={headingColor}>
                  Filters
                </Text>
                <Text fontSize="xs" color={mutedColor} fontWeight="500">
                  Refine dashboard data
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
            bg={bg}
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
