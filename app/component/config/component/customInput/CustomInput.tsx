"use client";

import {
  Box,
  Button,
  Checkbox,
  Flex,
  FormControl,
  FormErrorMessage,
  FormLabel,
  HStack,
  Icon,
  Input,
  InputGroup,
  InputRightElement,
  Switch,
  Tag,
  TagCloseButton,
  TagLabel,
  Textarea,
  useBreakpointValue,
  useColorMode,
  useColorModeValue,
  useTheme,
  Wrap,
  WrapItem,
} from "@chakra-ui/react";
import debounce from "lodash/debounce";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  RiArrowDownSLine,
  RiEyeLine,
  RiEyeOffLine,
  RiUploadCloud2Line,
} from "react-icons/ri";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import Select, { components } from "react-select";
import CreatableSelect from "react-select/creatable";
import stores from "../../../../store/stores";

interface CustomInputProps {
  type?:
    | "editor"
    | "password"
    | "number"
    | "text"
    | "radio"
    | "file"
    | "switch"
    | "textarea"
    | "select"
    | "creatable-select"
    | "date"
    | "time"
    | "checkbox"
    | "url"
    | "phone"
    | "dateAndTime"
    | "file-drag"
    | "tags"
    | "real-time-user-search"
    | "real-time-search"
    | "timeOnly";
  inputVariant?: "flushed" | "outline";
  label?: string;
  placeholder?: string;
  required?: boolean;
  error?: string | null;
  maxDate?: string;
  minDate?: string;
  disabledDates?: string[];
  name: string;
  isClear?: boolean;
  onChange?: any;
  onBlur?: any;
  value?: any;
  w?: string;
  options?: { label: string; value: string }[];
  isSearchable?: boolean;
  isMulti?: boolean;
  getOptionLabel?: any;
  getOptionValue?: any;
  rows?: number;
  disabled?: boolean;
  showError?: boolean;
  style?: React.CSSProperties;
  phone?: string;
  accept?: string;
  readOnly?: boolean;
  labelcolor?: string;
  isPortal?: boolean;
  params?: any;
  query?: any;
  parentStyle?: any;
  shouldUpdateSelectWithValue?: any;
  colorScheme?: any;
  id?: string;
  onKeyDown?: any;
  [x: string]: any;
}

const DropdownIndicator = (props: any) => (
  <components.DropdownIndicator {...props}>
    <Icon
      as={RiArrowDownSLine}
      boxSize={{ base: 4, md: 5 }}
      transition="transform 0.2s ease"
      transform={props.selectProps.menuIsOpen ? "rotate(180deg)" : "rotate(0deg)"}
    />
  </components.DropdownIndicator>
);

const CustomInput: React.FC<CustomInputProps> = ({
  type,
  label,
  placeholder,
  error,
  name,
  value,
  onChange,
  required,
  isClear = false,
  options,
  isSearchable,
  isMulti,
  getOptionLabel,
  getOptionValue,
  disabled,
  rows,
  style,
  showError,
  accept,
  readOnly,
  labelcolor,
  isPortal,
  minDate,
  maxDate,
  params,
  colorScheme,
  query = {},
  parentStyle = {},
  shouldUpdateSelectWithValue = false,
  inputVariant = "outline",
  ...rest
}) => {
  const [inputValue, setInputValue] = useState<string>("");
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const theme = useTheme();
  const isMounted = useRef(false);
  const { colorMode } = useColorMode();
  const [userOptions, setUserOptions] = useState(options || []);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [searchInput, setSearchInput] = useState("");

  // Compact 40px height on mobile, 44px on desktop; 16px text on mobile avoids iOS auto-zoom
  const isMobile = Boolean(useBreakpointValue({ base: true, md: false }));
  const controlHeight = isMobile ? "40px" : "44px";
  const controlRadius = isMobile ? "10px" : "12px";
  const controlFontSize = isMobile ? "16px" : "14px";

  const isInvalid = Boolean(error && showError);

  const handleTogglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  useEffect(() => {
    if (shouldUpdateSelectWithValue) {
      setUserOptions(options || []);
    }
  }, [options, shouldUpdateSelectWithValue]);

  const fetchSearchUsers = useCallback(
    async (searchValue: string) => {
      if (searchValue?.trim() === "") {
        return;
      }

      try {
        if (type === "real-time-user-search") {
          const response: any = await stores.auth.getCompanyUsers({
            page: 1,
            searchValue: searchValue,
            ...query,
          });
          setUserOptions(
            response.map((it: any) => ({
              label: `${it.user.name || it.user.email || it.user.username} (${it.user.email || it.user.username})`,
              value: it.user._id,
              name: it.user.name,
              email: it.user.email || it.user.username,
              username: it.user.username,
              code: it.user.code,
              role: it.user.role || it.user.userType,
              company: it.user.company,
              createdBy: it.user.createdBy,
            }))
          );
        } else if (type === "real-time-search") {
          const { entityName, functionName, key } = params || {};

          if (!entityName || !stores[entityName]) {
            throw new Error(`Invalid entityName: ${entityName}`);
          }

          const entityStore = stores[entityName];
          if (
            !functionName ||
            typeof entityStore[functionName] !== "function"
          ) {
            throw new Error(
              `Invalid functionName: ${functionName} for entity: ${entityName}`
            );
          }

          const response: any = await entityStore[functionName]({
            page: 1,
            searchValue: searchValue,
            ...query,
          });

          if (Array.isArray(response?.data)) {
            return setUserOptions(
              response.data.map((item: any) => ({
                label: item[key] || "Unknown",
                value: item._id,
              }))
            );
          }
        }
      } catch (err: any) {
        alert(err?.message);
      }
    },
    [type, params, query]
  );

  const debouncedFetchSearchUserResults = useMemo(
    () => debounce(fetchSearchUsers, 800),
    [fetchSearchUsers]
  );

  useEffect(() => {
    if (isMounted?.current && searchInput?.trim() !== "") {
      debouncedFetchSearchUserResults(searchInput);
    } else {
      isMounted.current = true;
    }
  }, [searchInput, debouncedFetchSearchUserResults]);

  const handleFileDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      setIsDragging(false);
      const files = event.dataTransfer.files;
      if (onChange) {
        onChange({ target: { name, files } });
      }
    },
    [name, onChange]
  );

  const handleTagAdd = (
    e?:
      | React.KeyboardEvent<HTMLInputElement>
      | React.MouseEvent<HTMLButtonElement>
  ) => {
    if ((e && "key" in e && e.key !== "Enter") || !inputValue.trim()) {
      return;
    }
    if (e && "key" in e) {
      e.preventDefault();
    }

    const newTags = [...(value || []), inputValue.trim()];
    if (onChange) {
      onChange(newTags);
    }
    setInputValue("");
  };

  const handleTagRemove = (tagToRemove: string) => {
    const newTags = (value || []).filter((tag: string) => tag !== tagToRemove);
    if (onChange) {
      onChange(newTags);
    }
  };

  // Theme tokens
  const inputBg = useColorModeValue("white", "rgba(255, 255, 255, 0.04)");
  const subtleBg = useColorModeValue("gray.50", "whiteAlpha.100");
  const borderColor = useColorModeValue("#E2E8F0", "rgba(255, 255, 255, 0.16)");
  const hoverBorderColor = useColorModeValue("#CBD5E1", "rgba(255, 255, 255, 0.28)");
  const focusBorderColor = "brand.500";
  const errorBorderColor = useColorModeValue("#E53E3E", "#FC8181");
  const placeholderColor = useColorModeValue("gray.400", "whiteAlpha.500");
  const textColor = useColorModeValue("gray.800", "whiteAlpha.900");
  const labelDefaultColor = useColorModeValue("gray.700", "gray.200");
  const mutedTextColor = useColorModeValue("gray.500", "whiteAlpha.600");
  const menuBg = useColorModeValue("#FFFFFF", "#1A202C");
  const menuBorder = useColorModeValue("#E2E8F0", "rgba(255, 255, 255, 0.12)");
  const menuShadow = useColorModeValue(
    "0 12px 32px -4px rgba(15, 23, 42, 0.12), 0 4px 12px -2px rgba(15, 23, 42, 0.06)",
    "0 16px 36px -4px rgba(0, 0, 0, 0.45)"
  );
  const focusRing = useColorModeValue(
    "0 0 0 3px rgba(98, 105, 255, 0.15)",
    "0 0 0 3px rgba(98, 105, 255, 0.28)"
  );
  const errorRing = useColorModeValue(
    "0 0 0 3px rgba(229, 62, 62, 0.15)",
    "0 0 0 3px rgba(252, 129, 129, 0.24)"
  );
  const dragBg = useColorModeValue("gray.50", "whiteAlpha.50");
  const dragActiveBg = useColorModeValue("brand.50", "rgba(98, 105, 255, 0.12)");

  const isOutline = inputVariant === "outline";
  const activeBorderColor = isInvalid ? errorBorderColor : borderColor;

  const fieldStyles = {
    variant: "unstyled",
    bg: isOutline ? inputBg : "transparent",
    color: textColor,
    border: isOutline ? "1px solid" : "none",
    borderColor: isOutline ? activeBorderColor : "transparent",
    borderBottomWidth: "1px",
    borderBottomStyle: "solid",
    borderBottomColor: activeBorderColor,
    borderRadius: isOutline ? { base: "10px", md: "12px" } : "0px",
    h: { base: "40px", md: "44px" },
    minH: { base: "40px", md: "44px" },
    px: isOutline ? { base: 3, md: 3.5 } : 1,
    py: 0,
    lineHeight: "normal",
    fontSize: { base: "16px", md: "14px" },
    fontWeight: "400",
    boxShadow: isOutline
      ? colorMode === "light"
        ? "0 1px 2px rgba(15, 23, 42, 0.04)"
        : "none"
      : "none",
    transition: "border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease",
    _placeholder: {
      color: placeholderColor,
      fontSize: "14px",
      fontWeight: "400",
    },
    _hover: {
      borderColor: isOutline
        ? isInvalid
          ? errorBorderColor
          : hoverBorderColor
        : "transparent",
      borderBottomColor: isInvalid ? errorBorderColor : hoverBorderColor,
    },
    _focus: {
      borderColor: isOutline
        ? isInvalid
          ? errorBorderColor
          : focusBorderColor
        : "transparent",
      borderBottomColor: isInvalid ? errorBorderColor : focusBorderColor,
      boxShadow: isOutline
        ? isInvalid
          ? errorRing
          : focusRing
        : `0px 1px 0px 0px var(--chakra-colors-${focusBorderColor.replace(".", "-")})`,
    },
    _focusVisible: {
      borderColor: isOutline
        ? isInvalid
          ? errorBorderColor
          : focusBorderColor
        : "transparent",
      borderBottomColor: isInvalid ? errorBorderColor : focusBorderColor,
      boxShadow: isOutline
        ? isInvalid
          ? errorRing
          : focusRing
        : `0px 1px 0px 0px var(--chakra-colors-${focusBorderColor.replace(".", "-")})`,
    },
    _disabled: {
      bg: subtleBg,
      color: mutedTextColor,
      cursor: "not-allowed",
      opacity: 0.75,
    },
    _readOnly: {
      bg: subtleBg,
    },
  } as const;

  const getSelectStyles = () => ({
    control: (baseStyles: any, state: any) => ({
      ...baseStyles,
      minHeight: controlHeight,
      height: isMulti ? "auto" : controlHeight,
      borderRadius: isOutline ? controlRadius : "0px",
      paddingLeft: isOutline ? (isMobile ? "4px" : "6px") : "0px",
      paddingRight: "4px",
      borderWidth: isOutline ? "1px" : "0px",
      borderBottomWidth: "1px",
      borderColor: isInvalid
        ? errorBorderColor
        : state.isFocused
        ? theme.colors.brand?.[500] || "#6269FF"
        : borderColor,
      backgroundColor: isOutline
        ? colorMode === "light"
          ? "#FFFFFF"
          : "rgba(255, 255, 255, 0.04)"
        : "transparent",
      color:
        colorMode === "light"
          ? "var(--chakra-colors-gray-800)"
          : "var(--chakra-colors-whiteAlpha-900)",
      fontSize: controlFontSize,
      fontWeight: 400,
      boxShadow: state.isFocused
        ? isInvalid
          ? errorRing
          : focusRing
        : isOutline && colorMode === "light"
        ? "0 1px 2px rgba(15, 23, 42, 0.04)"
        : "none",
      transition: "border-color 0.18s ease, box-shadow 0.18s ease",
      cursor: state.isDisabled ? "not-allowed" : "pointer",
      ":hover": {
        borderColor: isInvalid
          ? errorBorderColor
          : state.isFocused
          ? theme.colors.brand?.[500] || "#6269FF"
          : hoverBorderColor,
      },
    }),
    valueContainer: (styles: any) => ({
      ...styles,
      padding: isMobile ? "0 6px" : "2px 8px",
      gap: "3px",
    }),
    placeholder: (styles: any) => ({
      ...styles,
      color:
        colorMode === "light"
          ? "var(--chakra-colors-gray-400)"
          : "var(--chakra-colors-whiteAlpha-500)",
      fontSize: "14px",
      fontWeight: 400,
      marginLeft: "0px",
      marginRight: "0px",
    }),
    option: (styles: any, { isSelected, isFocused }: any) => ({
      ...styles,
      backgroundColor: isSelected
        ? theme.colors.brand?.[500] || "#6269FF"
        : isFocused
        ? colorMode === "light"
          ? theme.colors.brand?.[50] || "#F1F2FF"
          : "rgba(255, 255, 255, 0.08)"
        : "transparent",
      color: isSelected
        ? "#FFFFFF"
        : colorMode === "light"
        ? "#1A202C"
        : "#F7FAFC",
      padding: isMobile ? "8px 10px" : "9px 12px",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: isSelected ? 500 : 400,
      marginBottom: "2px",
      transition: "background-color 0.12s ease",
      ":active": {
        backgroundColor: isSelected
          ? theme.colors.brand?.[600] || "#4F56E5"
          : colorMode === "light"
          ? theme.colors.brand?.[100] || "#E0E2FF"
          : "rgba(255, 255, 255, 0.14)",
      },
    }),
    menu: (baseStyles: any) => ({
      ...baseStyles,
      backgroundColor: menuBg,
      border: `1px solid ${menuBorder}`,
      borderRadius: controlRadius,
      boxShadow: menuShadow,
      marginTop: "6px",
      overflow: "hidden",
      zIndex: 9999,
    }),
    menuList: (styles: any) => ({
      ...styles,
      padding: isMobile ? "4px" : "6px",
      maxHeight: isMobile ? "220px" : "280px",
    }),
    menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
    multiValue: (styles: any) => ({
      ...styles,
      backgroundColor:
        colorMode === "light"
          ? theme.colors.brand?.[50] || "#EEF0FF"
          : "rgba(98, 105, 255, 0.22)",
      borderRadius: "6px",
      paddingLeft: "3px",
      paddingRight: "2px",
      margin: "2px",
    }),
    multiValueLabel: (styles: any) => ({
      ...styles,
      color:
        colorMode === "light"
          ? theme.colors.brand?.[700] || "#3B42C4"
          : "#FFFFFF",
      fontSize: isMobile ? "12px" : "13px",
      fontWeight: 500,
      padding: isMobile ? "1px 4px" : "2px 4px",
    }),
    multiValueRemove: (styles: any) => ({
      ...styles,
      borderRadius: "4px",
      color:
        colorMode === "light"
          ? theme.colors.brand?.[600] || "#4F56E5"
          : "rgba(255,255,255,0.8)",
      ":hover": {
        backgroundColor: theme.colors.brand?.[500] || "#6269FF",
        color: "#FFFFFF",
      },
    }),
    singleValue: (styles: any, { data }: any) => ({
      ...styles,
      color:
        !data || data.value === ""
          ? colorMode === "light"
            ? "var(--chakra-colors-gray-400)"
            : "var(--chakra-colors-whiteAlpha-500)"
          : colorMode === "light"
          ? "var(--chakra-colors-gray-800)"
          : "var(--chakra-colors-whiteAlpha-900)",
      fontWeight: 400,
      marginLeft: "0px",
      marginRight: "0px",
    }),
    input: (styles: any) => ({
      ...styles,
      color:
        colorMode === "light"
          ? "var(--chakra-colors-gray-800)"
          : "var(--chakra-colors-whiteAlpha-900)",
      fontSize: controlFontSize,
      margin: "0px",
      paddingTop: "0px",
      paddingBottom: "0px",
    }),
    clearIndicator: (styles: any) => ({
      ...styles,
      color: colorMode === "light" ? "#718096" : "rgba(255,255,255,0.6)",
      padding: isMobile ? "4px" : "6px",
      cursor: "pointer",
      ":hover": {
        color: theme.colors.brand?.[500] || "#6269FF",
      },
    }),
    dropdownIndicator: (styles: any) => ({
      ...styles,
      color: colorMode === "light" ? "#718096" : "rgba(255,255,255,0.6)",
      padding: isMobile ? "4px" : "6px",
      ":hover": {
        color: theme.colors.brand?.[500] || "#6269FF",
      },
    }),
    indicatorSeparator: () => ({
      display: "none",
    }),
  });

  const renderInputComponent = () => {
    switch (type) {
      case "password":
        return (
          <InputGroup>
            <Input
              type={showPassword ? "text" : "password"}
              placeholder={placeholder}
              value={value}
              onChange={onChange}
              name={name}
              isRequired={required}
              isDisabled={disabled}
              pr={{ base: "2.5rem", md: "3rem" }}
              {...fieldStyles}
              {...rest}
            />
            <InputRightElement
              h="full"
              w={{ base: "2.5rem", md: "3rem" }}
              color={mutedTextColor}
              cursor="pointer"
              onClick={handleTogglePassword}
              _hover={{ color: textColor }}
              transition="color 0.15s ease"
            >
              {showPassword ? (
                <RiEyeOffLine size={isMobile ? 16 : 18} />
              ) : (
                <RiEyeLine size={isMobile ? 16 : 18} />
              )}
            </InputRightElement>
          </InputGroup>
        );

      case "number":
        return (
          <Input
            type="number"
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            name={name}
            isDisabled={disabled}
            {...fieldStyles}
            {...rest}
          />
        );

      case "textarea":
        return (
          <Textarea
            rows={rows || 3}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            name={name}
            isDisabled={disabled}
            resize="vertical"
            {...fieldStyles}
            h="auto"
            minH={{ base: "84px", md: "108px" }}
            py={{ base: 2, md: 3 }}
            {...rest}
          />
        );

      case "switch":
        return (
          <Switch
            name={name}
            onChange={onChange}
            isChecked={value}
            colorScheme={colorScheme || "brand"}
            size="md"
            {...rest}
          />
        );

      case "checkbox":
        return (
          <Checkbox
            name={name}
            onChange={onChange}
            isChecked={value}
            colorScheme={colorScheme || "brand"}
            size="md"
            {...rest}
          />
        );

      case "phone":
        return (
          <PhoneInput
            country="in"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            inputStyle={{
              backgroundColor:
                colorMode === "light" ? "#FFFFFF" : "rgba(255, 255, 255, 0.04)",
              borderColor: isInvalid ? errorBorderColor : borderColor,
              color: colorMode === "light" ? "#1A202C" : "#F7FAFC",
              width: "100%",
              height: controlHeight,
              borderRadius: controlRadius,
              fontSize: controlFontSize,
              fontWeight: 400,
              boxShadow:
                colorMode === "light"
                  ? "0 1px 2px rgba(15, 23, 42, 0.04)"
                  : "none",
            }}
            buttonStyle={{
              backgroundColor: colorMode === "light" ? "#F8FAFC" : "#2D3748",
              borderColor: isInvalid ? errorBorderColor : borderColor,
              borderTopLeftRadius: controlRadius,
              borderBottomLeftRadius: controlRadius,
              padding: "0 4px",
            }}
            dropdownStyle={{
              backgroundColor: menuBg,
              color: colorMode === "light" ? "#1A202C" : "#F7FAFC",
              borderRadius: controlRadius,
              border: `1px solid ${menuBorder}`,
              boxShadow: menuShadow,
            }}
          />
        );

      case "dateAndTime":
        return (
          <Input
            readOnly={readOnly}
            style={style}
            type="datetime-local"
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            name={name}
            isDisabled={disabled}
            {...fieldStyles}
            color={!value ? placeholderColor : textColor}
            {...rest}
          />
        );

      case "tags":
        return (
          <Box>
            <HStack align="stretch" spacing={2}>
              <Input
                placeholder={placeholder}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                name={name}
                isDisabled={disabled}
                onKeyDown={handleTagAdd}
                {...fieldStyles}
              />
              <Button
                onClick={handleTagAdd}
                colorScheme={colorScheme || "brand"}
                minW={{ base: "68px", md: "84px" }}
                h={{ base: "40px", md: "44px" }}
                borderRadius={{ base: "10px", md: "12px" }}
                fontSize="sm"
                fontWeight="600"
                isDisabled={disabled || !inputValue.trim()}
              >
                Add
              </Button>
            </HStack>
            {value?.length > 0 && (
              <Wrap mt={2} spacing={1.5}>
                {value.map((tag: string, index: number) => (
                  <WrapItem key={index}>
                    <Tag
                      size={{ base: "sm", md: "md" }}
                      borderRadius="8px"
                      colorScheme={colorScheme || "brand"}
                      variant="subtle"
                      px={2.5}
                      py={1}
                    >
                      <TagLabel fontWeight="500">{tag}</TagLabel>
                      <TagCloseButton onClick={() => handleTagRemove(tag)} />
                    </Tag>
                  </WrapItem>
                ))}
              </Wrap>
            )}
          </Box>
        );

      case "file-drag":
        return (
          <Box
            border="1.5px dashed"
            borderColor={
              isDragging
                ? "brand.500"
                : isInvalid
                ? errorBorderColor
                : borderColor
            }
            borderRadius={{ base: "12px", md: "14px" }}
            p={{ base: 4, md: 6 }}
            textAlign="center"
            bg={isDragging ? dragActiveBg : dragBg}
            transition="all 0.2s ease"
            cursor="pointer"
            _hover={{ borderColor: "brand.400", bg: dragActiveBg }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleFileDrop}
            onClick={() =>
              (
                document.getElementById(
                  `multiple-file-upload-with-draggable-${name}`
                ) as HTMLInputElement | null
              )?.click()
            }
          >
            <Flex direction="column" align="center" gap={1.5}>
              <Flex
                w={{ base: 9, md: 10 }}
                h={{ base: 9, md: 10 }}
                align="center"
                justify="center"
                borderRadius="full"
                bg={colorMode === "light" ? "white" : "whiteAlpha.100"}
                color="brand.500"
                boxShadow="sm"
              >
                <Icon as={RiUploadCloud2Line} boxSize={{ base: 4, md: 5 }} />
              </Flex>
              <Box color={textColor} fontSize="sm" fontWeight="600" mt={0.5}>
                Click to upload or drag and drop
              </Box>
              <Box color={mutedTextColor} fontSize="xs">
                {accept ? `Accepted formats: ${accept}` : "Select files from your device"}
              </Box>
            </Flex>
            <input
              type="file"
              name={name}
              multiple={isMulti}
              onChange={onChange}
              style={{ display: "none" }}
              id={`multiple-file-upload-with-draggable-${name}`}
              accept={accept}
            />
          </Box>
        );

      case "url":
        return (
          <Input
            readOnly={readOnly}
            style={style}
            type="url"
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            name={name}
            isDisabled={disabled}
            {...fieldStyles}
            {...rest}
          />
        );

      case "file":
        return (
          <Input
            readOnly={readOnly}
            style={style}
            type="file"
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            name={name}
            isDisabled={disabled}
            sx={{
              "::file-selector-button": {
                border: "none",
                borderRadius: "6px",
                bg: colorMode === "light" ? "brand.50" : "whiteAlpha.200",
                color: colorMode === "light" ? "brand.600" : "white",
                fontWeight: "600",
                fontSize: "xs",
                px: 2.5,
                py: 1,
                mr: 2.5,
                cursor: "pointer",
              },
            }}
            {...fieldStyles}
            h="auto"
            py={{ base: "5px", md: "6px" }}
            lineHeight="1.2"
            {...rest}
          />
        );

      case "date":
        return (
          <Input
            readOnly={readOnly}
            style={style}
            type="date"
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            name={name}
            isDisabled={disabled}
            min={minDate}
            max={maxDate}
            {...fieldStyles}
            color={!value ? placeholderColor : textColor}
            {...rest}
          />
        );

      case "select":
        return (
          <Select
            options={options}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            isClearable={isClear ? true : undefined}
            className={`chakra-select ${
              theme?.components?.Select?.baseStyle || ""
            }`}
            isMulti={isMulti}
            isSearchable={isSearchable}
            getOptionLabel={getOptionLabel}
            getOptionValue={getOptionValue}
            isDisabled={disabled}
            styles={getSelectStyles()}
            components={{
              IndicatorSeparator: null,
              DropdownIndicator,
            }}
            menuPosition={isPortal ? "fixed" : undefined}
            menuPortalTarget={
              typeof document !== "undefined" ? document.body : undefined
            }
          />
        );

      case "creatable-select":
        return (
          <CreatableSelect
            options={options}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            isClearable={isClear ? true : undefined}
            className={`chakra-select ${
              theme?.components?.Select?.baseStyle || ""
            }`}
            isMulti={isMulti}
            isDisabled={disabled}
            styles={getSelectStyles()}
            components={{
              IndicatorSeparator: null,
              DropdownIndicator,
            }}
            menuPosition={isPortal ? "fixed" : undefined}
            menuPortalTarget={
              typeof document !== "undefined" ? document.body : undefined
            }
          />
        );

      case "timeOnly":
        return (
          <Input
            readOnly={readOnly}
            style={style}
            type="time"
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            name={name}
            isDisabled={disabled}
            {...fieldStyles}
            {...rest}
          />
        );

      case "real-time-user-search":
      case "real-time-search":
        return isMulti ? (
          <Select
            key={name}
            name={name}
            options={userOptions}
            value={Array.isArray(value) ? value : []}
            onChange={(selectedOption: any) => {
              if (onChange) {
                onChange(selectedOption || []);
              }
            }}
            inputValue={searchInput}
            onInputChange={(input, { action }) => {
              if (action === "input-change") setSearchInput(input);
            }}
            placeholder={placeholder}
            isClearable={!!isClear}
            isMulti
            isSearchable={isSearchable}
            getOptionLabel={getOptionLabel}
            getOptionValue={getOptionValue}
            isDisabled={disabled}
            styles={getSelectStyles()}
            components={{
              IndicatorSeparator: null,
              DropdownIndicator,
            }}
            menuPosition={isPortal ? "fixed" : undefined}
            menuPortalTarget={
              isPortal && typeof document !== "undefined"
                ? document.body
                : undefined
            }
          />
        ) : (
          <Select
            key={name}
            name={name}
            options={userOptions}
            value={
              userOptions.find((opt: any) => opt?.value === value?.value) ||
              value ||
              null
            }
            onChange={(selectedOption: any) => {
              if (onChange) {
                onChange(selectedOption ? selectedOption : "");
              }
            }}
            inputValue={searchInput}
            onInputChange={(input) => setSearchInput(input)}
            placeholder={placeholder}
            isClearable={isClear ? true : undefined}
            isSearchable={isSearchable}
            getOptionLabel={getOptionLabel}
            getOptionValue={getOptionValue}
            isDisabled={disabled}
            styles={getSelectStyles()}
            components={{
              IndicatorSeparator: null,
              DropdownIndicator,
            }}
            menuPosition={isPortal ? "fixed" : undefined}
            menuPortalTarget={
              isPortal && typeof document !== "undefined"
                ? document.body
                : undefined
            }
          />
        );

      default:
        return (
          <Input
            type="text"
            placeholder={placeholder}
            value={value}
            isDisabled={disabled}
            onChange={onChange}
            name={name}
            {...fieldStyles}
            {...rest}
          />
        );
    }
  };

  return (
    <FormControl id={name} isInvalid={isInvalid} style={parentStyle}>
      {label && (
        <FormLabel
          color={labelcolor || labelDefaultColor}
          mb={{ base: 1, md: 1.5 }}
          fontSize={{ base: "12px", md: "13px" }}
          fontWeight="500"
          letterSpacing="-0.01em"
        >
          {label}
          {required && (
            <Box as="span" color="red.500" ml={1}>
              *
            </Box>
          )}
        </FormLabel>
      )}
      {renderInputComponent()}
      {showError && error && (
        <FormErrorMessage mt={1} fontSize="xs" fontWeight="500">
          {error}
        </FormErrorMessage>
      )}
    </FormControl>
  );
};

export default CustomInput;
