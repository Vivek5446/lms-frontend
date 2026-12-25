import StatCard from "@/app/component/common/StatCard/StatCard";
import { departmentStore } from "@/app/store/departmentStore/departmentStore";
import stores from "@/app/store/stores";
import {
  Badge,
  Box,
  Button,
  Center,
  Flex,
  Heading,
  HStack,
  Icon,
  IconButton,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tooltip,
  Tr,
  useColorModeValue,
  useDisclosure,
  VStack,
} from "@chakra-ui/react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import {
  FiEdit2,
  FiFileText,
  FiGrid,
  FiHash,
  FiLayers,
  FiPlus,
  FiTrash2,
} from "react-icons/fi";
import AddDepartmentModal from "./AddDepartment";

type DepartmentTableProps = {
  companyId?: string;
  companyName?: string;
};

const DepartmentTable = ({ companyId, companyName }: DepartmentTableProps) => {
  const role = String(
    stores.auth.userType || stores.auth.user?.role || ""
  ).toLowerCase();

  const canManageDepartments = role === "superadmin" || role === "admin";

  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure();

  const [selectedDept, setSelectedDept] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const limit = 5;

  const cardBg = useColorModeValue("white", "gray.800");
  const softBg = useColorModeValue("gray.50", "whiteAlpha.50");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const subtleBorderColor = useColorModeValue("gray.100", "whiteAlpha.100");
  const headingColor = useColorModeValue("gray.800", "gray.100");
  const mutedTextColor = useColorModeValue("gray.500", "gray.400");
  const tableHeadBg = useColorModeValue("gray.50", "gray.700");
  const rowHoverBg = useColorModeValue("brand.50", "whiteAlpha.50");
  const avatarBg = useColorModeValue("brand.50", "whiteAlpha.100");
  const avatarColor = useColorModeValue("brand.600", "brand.300");
  const errorBg = useColorModeValue("red.50", "red.900");
  const errorBorder = useColorModeValue("red.200", "red.700");
  const errorText = useColorModeValue("red.600", "red.300");
  const modalBg = useColorModeValue("white", "gray.800");
  const modalDeleteBg = useColorModeValue("red.50", "rgba(239, 68, 68, 0.14)");
  const modalDeleteColor = useColorModeValue("red.500", "red.400");

  useEffect(() => {
    if (companyId) {
      departmentStore
        .fetchDepartments(companyId, page, limit)
        .catch(() => undefined);
    }
  }, [companyId, page]);

  const totalPages = Math.max(
    1,
    Math.ceil((departmentStore.pagination?.total || 0) / limit)
  );

  const stats = {
    total: departmentStore.pagination?.total || 0,
    currentPage: departmentStore.departments.length,
    totalPages,
  };

  const handleEdit = (dept: any) => {
    setSelectedDept(dept);
    onOpen();
  };

  const handleCreate = () => {
    setSelectedDept(null);
    onOpen();
  };

  const handleDeleteClick = (id: string) => {
    setDeleteId(id);
    onDeleteOpen();
  };

  const handleSaved = async (mode: "create" | "update") => {
    if (!companyId) return;

    if (mode === "create" && page !== 1) {
      setPage(1);
      return;
    }

    await departmentStore.fetchDepartments(companyId, page, limit);
  };

  const confirmDelete = async () => {
    if (!deleteId || !companyId) return;

    const moveToPreviousPage =
      page > 1 && departmentStore.departments.length === 1;

    try {
      await departmentStore.deleteDepartment(deleteId);
      setDeleteId(null);
      onDeleteClose();

      if (moveToPreviousPage) {
        setPage((currentPage) => currentPage - 1);
        return;
      }

      await departmentStore.fetchDepartments(companyId, page, limit);
    } catch {}
  };

  const DepartmentAvatar = ({
    name,
    size = "md",
  }: {
    name?: string;
    size?: "sm" | "md";
  }) => (
    <Center
      w={size === "sm" ? 8 : 9}
      h={size === "sm" ? 8 : 9}
      borderRadius="xl"
      bg={avatarBg}
      color={avatarColor}
      fontWeight="600"
      fontSize="sm"
      flexShrink={0}
    >
      {name?.charAt(0).toUpperCase() || "D"}
    </Center>
  );

  const DepartmentActions = ({ dept }: { dept: any }) => {
    if (!canManageDepartments) return null;

    return (
      <HStack spacing={1} justify="flex-end">
        <Tooltip label="Edit department" hasArrow>
          <IconButton
            aria-label="Edit department"
            icon={<Icon as={FiEdit2} boxSize={3.5} />}
            size="sm"
            variant="ghost"
            colorScheme="brand"
            borderRadius="lg"
            onClick={() => handleEdit(dept)}
          />
        </Tooltip>

        <Tooltip label="Delete department" hasArrow>
          <IconButton
            aria-label="Delete department"
            icon={<Icon as={FiTrash2} boxSize={3.5} />}
            size="sm"
            variant="ghost"
            colorScheme="red"
            borderRadius="lg"
            onClick={() => handleDeleteClick(dept._id)}
          />
        </Tooltip>
      </HStack>
    );
  };

  return (
    <Stack spacing={{ base: 3, md: 4 }}>
      {companyId && departmentStore.departments.length > 0 && (
        <SimpleGrid columns={{ base: 2, md: 3 }} spacing={{ base: 2, md: 4 }}>
          <StatCard
            label="Total departments"
            value={stats.total}
            helper="Across organization"
            icon={FiGrid}
            colorScheme="brand"
          />
          <StatCard
            label="Showing"
            value={stats.currentPage}
            helper="Current page"
            icon={FiLayers}
            colorScheme="purple"
          />
          <Box gridColumn={{ base: "span 2", md: "auto" }}>
            <StatCard
              label="Page"
              value={`${page}/${stats.totalPages}`}
              helper="Navigation"
              icon={FiFileText}
              colorScheme="orange"
            />
          </Box>
        </SimpleGrid>
      )}

      <Box
        bg={cardBg}
        borderWidth="1px"
        borderColor={borderColor}
        borderRadius={{ base: "xl", md: "2xl" }}
        overflow="hidden"
        boxShadow="xs"
      >
        <Box p={{ base: 3.5, md: 5 }}>
          <Flex justify="space-between" align="center" gap={3} mb={{ base: 3.5, md: 5 }}>
            <Box minW={0}>
              <Heading fontSize={{ base: "sm", md: "md" }} fontWeight="600" color={headingColor}>
                Directory
              </Heading>
              <Text fontSize="xs" color={mutedTextColor} noOfLines={1}>
                {companyName
                  ? `Departments in ${companyName}`
                  : "Organization departments"}
              </Text>
            </Box>

            <Tooltip
              label={
                !companyId
                  ? "Please select a company first"
                  : !canManageDepartments
                    ? "Only Admins and Super Admins can manage departments"
                    : "Add department"
              }
              hasArrow
            >
              <Box flexShrink={0}>
                <IconButton
                  display={{ base: "inline-flex", sm: "none" }}
                  aria-label="Add department"
                  icon={<Icon as={FiPlus} boxSize={4} />}
                  size="sm"
                  w="34px"
                  h="34px"
                  borderRadius="lg"
                  colorScheme="brand"
                  onClick={handleCreate}
                  isDisabled={!companyId || !canManageDepartments}
                />
                <Button
                  display={{ base: "none", sm: "inline-flex" }}
                  leftIcon={<Icon as={FiPlus} boxSize={4} />}
                  colorScheme="brand"
                  size="sm"
                  h="36px"
                  px={4}
                  borderRadius="xl"
                  fontWeight="500"
                  fontSize="xs"
                  onClick={handleCreate}
                  isDisabled={!companyId || !canManageDepartments}
                >
                  Add department
                </Button>
              </Box>
            </Tooltip>
          </Flex>

          {departmentStore.isLoading ? (
            <Stack spacing={2.5}>
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} h="52px" borderRadius="xl" />
              ))}
            </Stack>
          ) : departmentStore.error ? (
            <Box
              p={{ base: 3, md: 4 }}
              bg={errorBg}
              borderRadius="xl"
              borderWidth="1px"
              borderColor={errorBorder}
            >
              <Text color={errorText} textAlign="center" fontSize="sm">
                {departmentStore.error}
              </Text>
            </Box>
          ) : departmentStore.departments.length === 0 ? (
            <Center
              flexDirection="column"
              p={{ base: 8, md: 12 }}
              textAlign="center"
              bg={softBg}
              borderRadius="2xl"
              borderWidth="1px"
              borderColor={borderColor}
              borderStyle="dashed"
            >
              <Icon as={FiHash} boxSize={8} color={mutedTextColor} mb={3} />
              <Text fontSize="md" fontWeight="600" color={headingColor}>
                No departments found
              </Text>
              <Text fontSize="xs" color={mutedTextColor} mt={1} maxW="sm">
                {companyName
                  ? `No departments have been created for ${companyName} yet.`
                  : "Please select a company to view its departments."}
              </Text>
              {companyId && canManageDepartments ? (
                <Button
                  leftIcon={<FiPlus size={14} />}
                  colorScheme="brand"
                  size="sm"
                  mt={4}
                  borderRadius="xl"
                  fontWeight="500"
                  onClick={handleCreate}
                >
                  Create department
                </Button>
              ) : null}
            </Center>
          ) : (
            <>
              {/* Mobile Cards */}
              <VStack display={{ base: "flex", md: "none" }} spacing={2.5} align="stretch">
                {departmentStore.departments.map((dept) => (
                  <Box
                    key={dept._id}
                    bg={softBg}
                    borderWidth="1px"
                    borderColor={subtleBorderColor}
                    borderRadius="xl"
                    p={3}
                  >
                    <Flex align="center" gap={3}>
                      <DepartmentAvatar name={dept.departmentName} size="sm" />
                      <Box minW={0} flex="1">
                        <Text
                          fontSize="sm"
                          fontWeight="500"
                          color={headingColor}
                          noOfLines={1}
                        >
                          {dept.departmentName}
                        </Text>
                        <Badge
                          mt={1}
                          variant="subtle"
                          colorScheme="brand"
                          borderRadius="full"
                          px={2}
                          py={0.5}
                          fontSize="11px"
                          fontWeight="500"
                        >
                          <HStack spacing={1}>
                            <Icon as={FiHash} boxSize={2.5} />
                            <Text>{dept.code}</Text>
                          </HStack>
                        </Badge>
                      </Box>
                      <DepartmentActions dept={dept} />
                    </Flex>
                  </Box>
                ))}
              </VStack>

              {/* Desktop Table */}
              <Box display={{ base: "none", md: "block" }} overflowX="auto" borderRadius="xl" borderWidth="1px" borderColor={borderColor}>
                <Table variant="simple" size="sm">
                  <Thead bg={tableHeadBg}>
                    <Tr>
                      <Th textTransform="none" fontWeight="500" py={3}>
                        Department name
                      </Th>
                      <Th textTransform="none" fontWeight="500" py={3}>
                        Code
                      </Th>
                      {canManageDepartments ? (
                        <Th textAlign="right" textTransform="none" fontWeight="500" py={3}>
                          Actions
                        </Th>
                      ) : null}
                    </Tr>
                  </Thead>

                  <Tbody>
                    {departmentStore.departments.map((dept) => (
                      <Tr
                        key={dept._id}
                        _hover={{ bg: rowHoverBg }}
                        transition="background 0.15s"
                      >
                        <Td py={3}>
                          <HStack spacing={3}>
                            <DepartmentAvatar name={dept.departmentName} />
                            <Text fontWeight="500" fontSize="sm" color={headingColor}>
                              {dept.departmentName}
                            </Text>
                          </HStack>
                        </Td>

                        <Td py={3}>
                          <Badge
                            variant="subtle"
                            colorScheme="brand"
                            borderRadius="full"
                            px={2.5}
                            py={0.5}
                            fontSize="xs"
                            fontWeight="500"
                          >
                            <HStack spacing={1}>
                              <Icon as={FiHash} boxSize={3} />
                              <Text>{dept.code}</Text>
                            </HStack>
                          </Badge>
                        </Td>

                        {canManageDepartments ? (
                          <Td py={3}>
                            <DepartmentActions dept={dept} />
                          </Td>
                        ) : null}
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              </Box>

              {/* Pagination */}
              <Flex
                align={{ base: "stretch", sm: "center" }}
                justify="space-between"
                mt={4}
                pt={4}
                borderTopWidth="1px"
                borderColor={borderColor}
                gap={3}
                direction={{ base: "column", sm: "row" }}
              >
                <Text
                  fontSize="xs"
                  color={mutedTextColor}
                  textAlign={{ base: "center", sm: "left" }}
                  sx={{ fontVariantNumeric: "tabular-nums" }}
                >
                  Page {page} of {totalPages} · {departmentStore.pagination?.total || 0} total
                </Text>

                <HStack spacing={1.5} justify={{ base: "center", sm: "flex-end" }}>
                  <Button
                    size="xs"
                    h="32px"
                    onClick={() => setPage((p) => p - 1)}
                    isDisabled={page === 1}
                    leftIcon={<ChevronLeftIcon size={14} />}
                    variant="outline"
                    colorScheme="brand"
                    borderRadius="lg"
                    fontWeight="500"
                    flex={{ base: 1, sm: "initial" }}
                  >
                    Prev
                  </Button>

                  <HStack spacing={1} display={{ base: "none", sm: "flex" }}>
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum: number;
                      if (totalPages <= 5) pageNum = i + 1;
                      else if (page <= 3) pageNum = i + 1;
                      else if (page >= totalPages - 2) pageNum = totalPages - 4 + i;
                      else pageNum = page - 2 + i;

                      return (
                        <Button
                          key={pageNum}
                          size="xs"
                          h="32px"
                          variant={page === pageNum ? "solid" : "outline"}
                          colorScheme="brand"
                          borderRadius="lg"
                          fontWeight="500"
                          onClick={() => setPage(pageNum)}
                          minW="32px"
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </HStack>

                  <Button
                    size="xs"
                    h="32px"
                    onClick={() => setPage((p) => p + 1)}
                    isDisabled={page >= totalPages}
                    rightIcon={<ChevronRightIcon size={14} />}
                    variant="outline"
                    colorScheme="brand"
                    borderRadius="lg"
                    fontWeight="500"
                    flex={{ base: 1, sm: "initial" }}
                  >
                    Next
                  </Button>
                </HStack>
              </Flex>
            </>
          )}
        </Box>
      </Box>

      <AddDepartmentModal
        isOpen={isOpen}
        onClose={() => {
          setSelectedDept(null);
          onClose();
        }}
        initialData={selectedDept}
        companyId={companyId}
        companyName={companyName}
        onSaved={handleSaved}
      />

      <Modal
        isOpen={isDeleteOpen}
        onClose={onDeleteClose}
        isCentered
        size={{ base: "xs", md: "md" }}
      >
        <ModalOverlay backdropFilter="blur(4px)" />
        <ModalContent mx={4} borderRadius="2xl" bg={modalBg}>
          <ModalHeader fontSize="md" fontWeight="600" color={headingColor}>
            Delete department
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Flex align="center" justify="center" direction="column" py={3}>
              <Center p={3.5} borderRadius="full" bg={modalDeleteBg} color={modalDeleteColor} mb={3}>
                <Icon as={FiTrash2} boxSize={5} />
              </Center>
              <Text fontSize="sm" fontWeight="500" textAlign="center" color={headingColor}>
                Are you sure you want to delete this department?
              </Text>
              <Text fontSize="xs" color={mutedTextColor} mt={1.5} textAlign="center">
                This action cannot be undone.
              </Text>
            </Flex>
          </ModalBody>
          <ModalFooter gap={2} flexDirection={{ base: "column-reverse", sm: "row" }}>
            <Button
              variant="ghost"
              size="sm"
              borderRadius="xl"
              fontWeight="500"
              onClick={onDeleteClose}
              width={{ base: "100%", sm: "auto" }}
            >
              Cancel
            </Button>
            <Button
              colorScheme="red"
              size="sm"
              borderRadius="xl"
              fontWeight="500"
              onClick={confirmDelete}
              isLoading={departmentStore.isSubmitting}
              leftIcon={<Icon as={FiTrash2} boxSize={3.5} />}
              width={{ base: "100%", sm: "auto" }}
            >
              Delete
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Stack>
  );
};

export default observer(DepartmentTable);
