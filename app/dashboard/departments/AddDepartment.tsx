import CustomInput from "@/app/component/config/component/customInput/CustomInput";
import { departmentStore } from "@/app/store/departmentStore/departmentStore";
import {
  Box,
  Button,
  HStack,
  Icon,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Stack,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { FiBriefcase, FiLayers } from "react-icons/fi";

type AddDepartmentModalProps = {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  companyId?: string;
  companyName?: string;
  onSaved?: (_mode: "create" | "update") => Promise<void> | void;
};

const AddDepartmentModal = ({
  isOpen,
  onClose,
  initialData,
  companyId,
  companyName,
  onSaved,
}: AddDepartmentModalProps) => {
  const [formData, setFormData] = useState({ name: "", code: "" });

  const isEditMode = Boolean(initialData?._id);

  const modalBg = useColorModeValue("white", "gray.900");
  const borderColor = useColorModeValue("gray.200", "whiteAlpha.200");
  const softBg = useColorModeValue("gray.50", "whiteAlpha.100");
  const titleColor = useColorModeValue("gray.800", "gray.100");
  const mutedTextColor = useColorModeValue("gray.500", "gray.400");
  const companyTextColor = useColorModeValue("gray.700", "gray.200");
  const iconBg = useColorModeValue("brand.50", "whiteAlpha.100");
  const iconColor = useColorModeValue("brand.600", "brand.300");
  const warningBg = useColorModeValue("orange.50", "orange.900");
  const warningBorder = useColorModeValue("orange.100", "orange.700");
  const warningText = useColorModeValue("orange.700", "orange.200");

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.departmentName || "",
        code: initialData.code || "",
      });
    } else {
      setFormData({ name: "", code: "" });
    }
  }, [initialData, isOpen]);

  const departmentName = formData.name.trim();
  const code = formData.code.trim();

  const isDisabled = !departmentName || !code || (!isEditMode && !companyId);

  const handleSave = async () => {
    if (isDisabled) return;

    const mode = isEditMode ? "update" : "create";

    try {
      if (mode === "update") {
        await departmentStore.updateDepartment(initialData._id, {
          departmentName,
          code,
        });
      } else {
        await departmentStore.createDepartment({
          departmentName,
          code,
          companyId,
        });
      }

      await onSaved?.(mode);
      onClose();
    } catch (error) {
      console.error("Failed to save department:", error);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      isCentered
      motionPreset="slideInBottom"
      size={{ base: "xs", sm: "sm", md: "md" }}
    >
      <ModalOverlay backdropFilter="blur(4px)" bg="blackAlpha.400" />

      <ModalContent
        mx={{ base: 3, sm: 4 }}
        borderRadius="2xl"
        boxShadow="xl"
        bg={modalBg}
        overflow="hidden"
      >
        <Box h="3px" bg="brand.500" />

        <ModalHeader
          px={{ base: 4, md: 6 }}
          py={{ base: 4, md: 5 }}
          borderBottomWidth="1px"
          borderColor={borderColor}
        >
          <HStack spacing={3} align="center" pr={8}>
            <Box
              display="flex"
              alignItems="center"
              justifyContent="center"
              w={9}
              h={9}
              borderRadius="xl"
              bg={iconBg}
              color={iconColor}
              flexShrink={0}
            >
              <Icon as={FiLayers} boxSize={4} />
            </Box>

            <Box minW={0}>
              <Text
                fontSize={{ base: "md", md: "lg" }}
                fontWeight="600"
                color={titleColor}
                lineHeight="1.2"
              >
                {isEditMode ? "Update department" : "New department"}
              </Text>

              <Text
                mt={0.5}
                fontSize="xs"
                color={mutedTextColor}
                fontWeight="400"
                noOfLines={1}
              >
                {isEditMode
                  ? "Edit department name and code."
                  : "Create a department for the selected company."}
              </Text>
            </Box>
          </HStack>
        </ModalHeader>

        <ModalCloseButton top={{ base: 3, md: 4 }} right={{ base: 3, md: 4 }} />

        <ModalBody px={{ base: 4, md: 6 }} py={{ base: 4, md: 5 }}>
          <Stack spacing={4}>
            <Box
              p={{ base: 3, md: 3.5 }}
              bg={softBg}
              borderRadius="xl"
              borderWidth="1px"
              borderColor={borderColor}
            >
              <HStack spacing={3} align="center">
                <Box
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  w={8}
                  h={8}
                  borderRadius="lg"
                  bg={iconBg}
                  color={iconColor}
                  flexShrink={0}
                >
                  <Icon as={FiBriefcase} boxSize={4} />
                </Box>

                <Box minW={0}>
                  <Text fontSize="11px" fontWeight="500" color={mutedTextColor}>
                    Company
                  </Text>
                  <Text
                    fontSize="sm"
                    fontWeight="500"
                    color={companyTextColor}
                    noOfLines={1}
                  >
                    {companyName || "No company selected"}
                  </Text>
                </Box>
              </HStack>
            </Box>

            {!isEditMode && !companyId ? (
              <Box
                px={3}
                py={2.5}
                bg={warningBg}
                borderRadius="xl"
                borderWidth="1px"
                borderColor={warningBorder}
              >
                <Text fontSize="xs" fontWeight="500" color={warningText}>
                  Please select a company before creating a department.
                </Text>
              </Box>
            ) : null}

            <CustomInput
              label="Department name"
              placeholder="e.g. Engineering"
              name="name"
              value={formData.name}
              onChange={(e: any) =>
                setFormData((previous) => ({
                  ...previous,
                  name: e.target.value,
                }))
              }
            />

            <CustomInput
              label="Department code"
              placeholder="e.g. ENG-01"
              name="code"
              value={formData.code}
              onChange={(e: any) =>
                setFormData((previous) => ({
                  ...previous,
                  code: e.target.value.toUpperCase(),
                }))
              }
            />

            <Text fontSize="xs" color={mutedTextColor} lineHeight="1.5">
              Keep codes short and easy to identify, e.g.{" "}
              <Text as="span" fontWeight="500" color={companyTextColor}>
                ENG
              </Text>{" "}
              or{" "}
              <Text as="span" fontWeight="500" color={companyTextColor}>
                HR-01
              </Text>
              .
            </Text>
          </Stack>
        </ModalBody>

        <ModalFooter
          px={{ base: 4, md: 6 }}
          py={{ base: 3.5, md: 4 }}
          gap={2}
          borderTopWidth="1px"
          borderColor={borderColor}
          flexDirection={{ base: "column-reverse", sm: "row" }}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            fontWeight="500"
            width={{ base: "100%", sm: "auto" }}
            borderRadius="xl"
          >
            Cancel
          </Button>

          <Button
            colorScheme="brand"
            size="sm"
            h="38px"
            px={5}
            fontWeight="500"
            onClick={handleSave}
            isDisabled={isDisabled}
            isLoading={departmentStore.isSubmitting}
            loadingText={isEditMode ? "Saving..." : "Creating..."}
            width={{ base: "100%", sm: "auto" }}
            borderRadius="xl"
          >
            {isEditMode ? "Update changes" : "Create department"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AddDepartmentModal;
