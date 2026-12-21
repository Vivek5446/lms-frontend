"use client";

import {
  Avatar,
  Badge,
  Box,
  Flex,
  Heading,
  Icon,
  IconButton,
  SimpleGrid,
  Text,
  useBreakpointValue,
  useColorModeValue,
  VStack,
  Wrap,
  WrapItem,
} from "@chakra-ui/react";
import {
  ArrowLeft,
  Award,
  Briefcase,
  Building2,
  Calendar,
  Globe,
  Hash,
  Layers,
  Mail,
  Map,
  MapPin,
  Phone,
} from "lucide-react";
import CommonDrawer from "../../../component/common/Drawer/CommonDrawer";

const getUserStatusMeta = (user: any) => {
  if (user?.status === "INACTIVE" || user?.isEnabled === false || user?.is_enabled === false) {
    return { label: "Inactive", colorScheme: "red" };
  }

  if (user?.status === "ACTIVE" || user?.isActive) {
    return { label: "Active", colorScheme: "green" };
  }

  return { label: "Pending", colorScheme: "orange" };
};

const useSurface = () => ({
  bg: useColorModeValue("white", "gray.800"),
  border: useColorModeValue("blackAlpha.100", "whiteAlpha.100"),
  shadow: useColorModeValue(
    "0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.04)",
    "0 1px 2px rgba(0, 0, 0, 0.24)"
  ),
});

const SectionCard = ({ title, children }: { title: string; children: React.ReactNode }) => {
  const surface = useSurface();
  const titleColor = useColorModeValue("gray.800", "gray.100");

  return (
    <Box
      as="section"
      p={{ base: 4, md: 6 }}
      bg={surface.bg}
      borderWidth="1px"
      borderColor={surface.border}
      borderRadius="2xl"
      boxShadow={surface.shadow}
    >
      <Heading as="h3" fontSize="sm" fontWeight="600" color={titleColor} mb={{ base: 4, md: 5 }}>
        {title}
      </Heading>
      {children}
    </Box>
  );
};

/* ================= DETAIL ROW FIELD ================= */
const DetailField = ({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value?: string | null;
  icon: React.ElementType;
  color: string;
}) => {
  const iconBg = useColorModeValue(`${color}.50`, "whiteAlpha.100");
  const iconColor = useColorModeValue(`${color}.600`, `${color}.200`);
  const labelColor = useColorModeValue("gray.500", "gray.400");
  const valueColor = useColorModeValue("gray.800", "white");

  return (
    <Flex align="center" gap={3} minW={0}>
      <Flex boxSize="36px" flexShrink={0} align="center" justify="center" borderRadius="xl" bg={iconBg} color={iconColor}>
        <Icon as={icon} boxSize={4} />
      </Flex>
      <Box minW={0}>
        <Text fontSize="xs" color={labelColor}>
          {label}
        </Text>
        <Text fontSize="sm" fontWeight="600" color={valueColor} wordBreak="break-word">
          {value || "--"}
        </Text>
      </Box>
    </Flex>
  );
};

const UserDetailsModal = ({
  isOpen,
  onClose,
  user,
  formatRoleLabel,
}: {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  formatRoleLabel: (role: string) => string;
}) => {
  const surface = useSurface();
  const statusMeta = getUserStatusMeta(user);
  const drawerWidth = useBreakpointValue({ base: "100%", md: "75%" }) ?? "100%";
  const pageBg = useColorModeValue("gray.50", "gray.900");
  const headerBg = useColorModeValue("rgba(255, 255, 255, 0.85)", "rgba(23, 25, 35, 0.85)");
  const titleColor = useColorModeValue("gray.900", "white");
  const muted = useColorModeValue("gray.500", "gray.400");
  const hoverBg = useColorModeValue("gray.100", "whiteAlpha.100");
  const coverBg = useColorModeValue(
    "linear(to-r, blue.50, purple.50)",
    "linear(to-r, whiteAlpha.100, whiteAlpha.50)"
  );

  return (
    <CommonDrawer isOpen={isOpen} onClose={onClose} width={drawerWidth} isFullHeight>
      <Flex
        position="sticky"
        top={0}
        zIndex={10}
        align="center"
        gap={3}
        px={{ base: 3, md: 6 }}
        py={3}
        bg={headerBg}
        backdropFilter="blur(12px)"
        borderBottomWidth="1px"
        borderColor={surface.border}
      >
        <IconButton
          aria-label="Close"
          icon={<ArrowLeft size={18} />}
          onClick={onClose}
          variant="ghost"
          borderRadius="full"
          _hover={{ bg: hoverBg }}
        />
        <Heading as="h2" fontSize={{ base: "md", md: "lg" }} fontWeight="700" color={titleColor}>
          User details
        </Heading>
      </Flex>

      <Box minH="100%" bg={pageBg} px={{ base: 3, md: 6 }} pt={{ base: 3, md: 6 }} pb={24}>
        <VStack align="stretch" spacing={{ base: 3, md: 5 }} maxW="1040px" mx="auto">
          {/* Profile */}
          <Box
            overflow="hidden"
            bg={surface.bg}
            borderWidth="1px"
            borderColor={surface.border}
            borderRadius="2xl"
            boxShadow={surface.shadow}
          >
            <Box h={{ base: "64px", md: "88px" }} bgGradient={coverBg} />
            <Flex
              direction={{ base: "column", sm: "row" }}
              align={{ base: "center", sm: "flex-start" }}
              gap={{ base: 3, md: 5 }}
              px={{ base: 4, md: 6 }}
              pb={{ base: 5, md: 6 }}
              textAlign={{ base: "center", sm: "left" }}
            >
              <Avatar
                size="xl"
                mt="-40px"
                name={user?.name || "User"}
                src={user?.pic?.url}
                bg="blue.500"
                color="white"
                borderWidth="4px"
                borderColor={surface.bg}
              />
              <Box minW={0} flex={1} pt={{ sm: 3 }}>
                <Text fontSize={{ base: "lg", md: "xl" }} fontWeight="700" color={titleColor} wordBreak="break-word">
                  {user?.name || "User"}
                </Text>
                <Flex mt={1} align="center" justify={{ base: "center", sm: "flex-start" }} gap={2} color={muted}>
                  <Icon as={Mail} boxSize={3.5} flexShrink={0} />
                  <Text fontSize="sm" wordBreak="break-all">
                    {user?.email || "No email available"}
                  </Text>
                </Flex>
                <Wrap mt={3} spacing={2} justify={{ base: "center", sm: "flex-start" }}>
                  <WrapItem>
                    <Badge colorScheme="blue" variant="subtle" px={3} py={1} borderRadius="full" textTransform="none" fontWeight="600">
                      {formatRoleLabel(user?.role || "user")}
                    </Badge>
                  </WrapItem>
                  <WrapItem>
                    <Badge colorScheme={statusMeta.colorScheme} variant="subtle" px={3} py={1} borderRadius="full" textTransform="none" fontWeight="600">
                      {statusMeta.label}
                    </Badge>
                  </WrapItem>
                </Wrap>
              </Box>
            </Flex>
          </Box>

          {/* Account Details */}
          <SectionCard title="Account information">
            <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} spacingY={5} spacingX={6}>
              <DetailField label="Employee code" value={user?.code} icon={Hash} color="purple" />
              <DetailField label="Mobile number" value={user?.mobileNumber} icon={Phone} color="green" />
              <DetailField label="Designation" value={user?.designation} icon={Briefcase} color="blue" />
              <DetailField label="Department" value={user?.department} icon={Layers} color="teal" />
              <DetailField label="City" value={user?.city} icon={MapPin} color="orange" />
              <DetailField label="State" value={user?.state} icon={Map} color="orange" />
              <DetailField label="Country" value={user?.country || "India"} icon={Globe} color="orange" />
              <DetailField
                label="Joining date"
                value={user?.joiningDate ? String(user.joiningDate).slice(0, 10) : "--"}
                icon={Calendar}
                color="cyan"
              />
            </SimpleGrid>
          </SectionCard>

          {/* Company Details */}
          <SectionCard title="Organization">
            <SimpleGrid columns={{ base: 1, sm: 2 }} spacingY={5} spacingX={6}>
              <DetailField
                label="Current company"
                value={user?.company?.name || user?.company?.company_name || "Unassigned"}
                icon={Building2}
                color="blue"
              />
              <DetailField
                label="Created by"
                value={user?.createdBy?.name || user?.createdBy?.email || "System"}
                icon={Award}
                color="pink"
              />
            </SimpleGrid>
          </SectionCard>
        </VStack>
      </Box>
    </CommonDrawer>
  );
};

export default UserDetailsModal;