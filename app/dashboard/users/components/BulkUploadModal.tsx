"use client";

import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Icon,
  Text,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import { FiDownload, FiFileText, FiLock, FiUploadCloud } from "react-icons/fi";
import ReactSelect from "react-select";
import CommonDrawer from "../../../component/common/Drawer/CommonDrawer";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  bulkForm: any;
  setBulkForm: any;
  isSuperadmin: boolean;
  managedCompanies: any[];
  filteredCompanies: any[];
  borderColor: string;
  tableHeadBg: string;
  muted: string;
  selectedBulkManagerLevels: number;
  uploadRoleOptions: Array<{
    value: string;
    label: string;
    description: string;
  }>;

  getRootProps: any;
  getInputProps: any;
  isDragActive: boolean;

  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;

  loading: boolean;

  onDownloadTemplate: () => void;
  onUpload: () => void;
};

const StepCard = ({
  step,
  title,
  description,
  children,
}: {
  step: number;
  title: string;
  description: string;
  children: React.ReactNode;
}) => {
  const bg = useColorModeValue("white", "gray.800");
  const border = useColorModeValue("blackAlpha.100", "whiteAlpha.100");
  const shadow = useColorModeValue(
    "0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.04)",
    "0 1px 2px rgba(0, 0, 0, 0.24)"
  );
  const stepBg = useColorModeValue("blue.50", "whiteAlpha.100");
  const stepColor = useColorModeValue("blue.600", "blue.200");
  const titleColor = useColorModeValue("gray.800", "white");
  const descColor = useColorModeValue("gray.500", "gray.400");

  return (
    <Box bg={bg} borderWidth="1px" borderColor={border} borderRadius="2xl" boxShadow={shadow} p={{ base: 4, md: 5 }}>
      <Flex gap={3} mb={4}>
        <Flex
          boxSize="28px"
          flexShrink={0}
          align="center"
          justify="center"
          borderRadius="full"
          bg={stepBg}
          color={stepColor}
          fontSize="sm"
          fontWeight="700"
        >
          {step}
        </Flex>
        <Box minW={0}>
          <Text fontSize="sm" fontWeight="600" lineHeight="28px" color={titleColor}>
            {title}
          </Text>
          <Text fontSize="sm" color={descColor}>
            {description}
          </Text>
        </Box>
      </Flex>
      {children}
    </Box>
  );
};

const BulkUploadModal = ({
  isOpen,
  onClose,
  bulkForm,
  setBulkForm,
  isSuperadmin,
  filteredCompanies,
  muted,
  getRootProps,
  getInputProps,
  isDragActive,
  selectedFile,
  setSelectedFile,
  loading,
  onDownloadTemplate,
  onUpload,
}: Props) => {
  const zoneBorder = useColorModeValue("gray.300", "whiteAlpha.300");
  const zoneBg = useColorModeValue("gray.50", "whiteAlpha.50");
  const zoneActiveBg = useColorModeValue("blue.50", "whiteAlpha.100");
  const iconBg = useColorModeValue("white", "whiteAlpha.100");
  const titleColor = useColorModeValue("gray.800", "white");

  const selectBg = useColorModeValue("#FFFFFF", "#1A202C");
  const selectText = useColorModeValue("#1A202C", "#F7FAFC");
  const selectBorder = useColorModeValue("#E2E8F0", "#4A5568");
  const selectHover = useColorModeValue("#EBF8FF", "#2D3748");

  const selectStyles = {
    control: (base: any, state: any) => ({
      ...base,
      minHeight: "42px",
      borderRadius: "12px",
      backgroundColor: selectBg,
      borderColor: state.isFocused ? "#4299E1" : selectBorder,
      boxShadow: state.isFocused ? "0 0 0 1px #4299E1" : "none",
      "&:hover": {
        borderColor: state.isFocused ? "#4299E1" : selectBorder,
      },
    }),
    singleValue: (base: any) => ({ ...base, color: selectText }),
    input: (base: any) => ({ ...base, color: selectText }),
    menu: (base: any) => ({
      ...base,
      borderRadius: "12px",
      overflow: "hidden",
      backgroundColor: selectBg,
      zIndex: 9999,
    }),
    option: (base: any, state: any) => ({
      ...base,
      backgroundColor: state.isSelected ? "#3182CE" : state.isFocused ? selectHover : "transparent",
      color: state.isSelected ? "#FFFFFF" : selectText,
    }),
  };

  const companyOptions = filteredCompanies.map((c: any) => ({
    label: c.company_name,
    value: c._id,
  }));

  const selectedOption = companyOptions.find(
    (opt) => opt.value === bulkForm.companyId
  );
  const companyReady = Boolean(bulkForm.companyId);
  const uploadUnlocked = !isSuperadmin || companyReady;
  const stepOffset = isSuperadmin ? 1 : 0;

  const handleClose = () => {
    onClose();
    setSelectedFile(null);
  };

  return (
    <CommonDrawer
      isOpen={isOpen}
      isFullHeight
      onClose={handleClose}
      title="Bulk Upload Users"
      subtitle="Download the Excel template and upload your user list"
      size="lg"
      bodyProps={{ p: { base: 3, md: 6 } }}
      footer={
        <>
          <Button variant="ghost" borderRadius="xl" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            colorScheme="blue"
            borderRadius="xl"
            leftIcon={<Icon as={FiUploadCloud} />}
            onClick={onUpload}
            isDisabled={!selectedFile || (isSuperadmin && !companyReady)}
            isLoading={loading}
            loadingText="Uploading..."
          >
            Upload Users
          </Button>
        </>
      }
    >
      <VStack align="stretch" spacing={{ base: 3, md: 4 }}>
        {/* ================= COMPANY SELECTION ================= */}
        {isSuperadmin && (
          <StepCard step={1} title="Choose a company" description="Users will be added to this company.">
            <FormControl isRequired>
              <FormLabel fontSize="sm" fontWeight="500">
                Company
              </FormLabel>
              <ReactSelect
                placeholder="Search and choose company..."
                options={companyOptions}
                value={selectedOption}
                onChange={(opt: any) =>
                  setBulkForm((p: any) => ({
                    ...p,
                    companyId: opt?.value || "",
                    createCompany: false,
                  }))
                }
                styles={selectStyles}
              />
            </FormControl>
          </StepCard>
        )}

        {/* ================= TEMPLATE ================= */}
        <StepCard
          step={1 + stepOffset}
          title="Get the template"
          description="Download it and fill in your user details."
        >
          <Button
            w={{ base: "100%", sm: "auto" }}
            variant="outline"
            colorScheme="blue"
            borderRadius="xl"
            leftIcon={<Icon as={FiDownload} />}
            onClick={onDownloadTemplate}
            isDisabled={isSuperadmin && !companyReady}
          >
            Download Template
          </Button>
        </StepCard>

        {/* ================= DROPZONE ================= */}
        <StepCard step={2 + stepOffset} title="Upload your file" description="Choose one .xlsx file up to 5 MB with at most 500 users.">
          {uploadUnlocked ? (
            <Box
              {...getRootProps()}
              borderWidth="1px"
              borderStyle="dashed"
              borderColor={isDragActive || selectedFile ? "blue.400" : zoneBorder}
              borderRadius="xl"
              px={4}
              py={{ base: 6, md: 9 }}
              textAlign="center"
              cursor="pointer"
              bg={isDragActive ? zoneActiveBg : zoneBg}
              _hover={{ bg: zoneActiveBg, borderColor: "blue.300" }}
              _focusVisible={{ outline: "none", boxShadow: "outline" }}
              transition="all 0.2s"
            >
              <input {...getInputProps()} />
              <VStack spacing={3}>
                <Flex boxSize="52px" align="center" justify="center" borderRadius="2xl" bg={iconBg} boxShadow="sm">
                  <Icon
                    as={selectedFile ? FiFileText : FiUploadCloud}
                    boxSize={6}
                    color="blue.500"
                  />
                </Flex>
                <Text fontSize="sm" fontWeight="600" color={titleColor} wordBreak="break-all">
                  {selectedFile ? selectedFile.name : "Drag and drop your Excel file here"}
                </Text>
                <Text fontSize="xs" color={muted}>
                  {selectedFile
                    ? "Ready to upload. Click or drag another file to replace it."
                    : "or click to browse"}
                </Text>
              </VStack>
            </Box>
          ) : (
            <Flex
              direction="column"
              align="center"
              gap={2}
              borderRadius="xl"
              px={4}
              py={{ base: 6, md: 9 }}
              bg={zoneBg}
              textAlign="center"
            >
              <Icon as={FiLock} boxSize={5} color={muted} />
              <Text fontSize="sm" color={muted}>
                Select a company above to unlock the upload area.
              </Text>
            </Flex>
          )}
        </StepCard>
      </VStack>
    </CommonDrawer>
  );
};

export default BulkUploadModal;
