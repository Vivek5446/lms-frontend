"use client";

import {
  Badge,
  Box,
  Button,
  Checkbox,
  Divider,
  Flex,
  FormControl,
  FormLabel,
  Grid,
  GridItem,
  HStack,
  Icon,
  SimpleGrid,
  Switch,
  Text,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import { Formik, Form as FormikForm, getIn } from "formik";
import {
  Building2,
  Globe,
  MapPin,
  Palette,
} from "lucide-react";
import { useEffect, useState } from "react";
import * as Yup from "yup";

import BrandColorField from "../../../component/common/BrandColorField/BrandColorField";
import CustomInput from "../../../component/config/component/customInput/CustomInput";
import { getApiErrorMessage } from "../../../config/utils/apiError";
import { SITE_URL } from "../../../config/utils/variables";
import { DEFAULT_LEARNER_PRIMARY_COLOR, normalizeHexColor } from "../../../theme/theme";

/* ================= SECTION CARD ================= */
const SectionCard = ({ title, icon, children }: any) => {
  const bg = useColorModeValue("white", "rgba(255, 255, 255, 0.05)");
  const borderColor = useColorModeValue("gray.200", "whiteAlpha.200");
  const headerColor = useColorModeValue("gray.500", "gray.400");

  return (
    <Box mb={{ base: 4, md: 6 }}>
      {/* Native App Section Header */}
      <Box mb={2} px={{ base: 4, md: 5 }}>
        <Text fontSize="xs" fontWeight="bold" textTransform="uppercase" letterSpacing="wider" color={headerColor}>
          {title}
        </Text>
      </Box>

      {/* Grouped Settings Block */}
      <Box
        bg={bg}
        borderRadius="2xl"
        border="1px solid"
        borderColor={borderColor}
        overflow="hidden"
        boxShadow="sm"
      >
        <Box p={{ base: 4, md: 5 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};

/* ================= UTILS ================= */
const slugifyTenant = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

const buildTenantPreview = (slug: string, customDomain?: string) => {
  if (customDomain?.trim()) {
    const normalized = customDomain.trim().replace(/^https?:\/\//, "");
    return `https://${normalized}`;
  }

  const siteUrl = SITE_URL || "http://localhost:3000";

  try {
    const parsed = new URL(siteUrl);
    return `${parsed.protocol}//${slug}.${parsed.hostname}`;
  } catch {
    return slug ? `https://${slug}.localhost` : "";
  }
};

const getContrastTextColor = (hexColor?: string) => {
  const normalizedColor = normalizeHexColor(hexColor, DEFAULT_LEARNER_PRIMARY_COLOR).replace("#", "");
  const red = Number.parseInt(normalizedColor.slice(0, 2), 16);
  const green = Number.parseInt(normalizedColor.slice(2, 4), 16);
  const blue = Number.parseInt(normalizedColor.slice(4, 6), 16);
  const luminance = (red * 299 + green * 587 + blue * 114) / 1000;

  return luminance >= 150 ? "gray.900" : "white";
};

/* ================= INITIAL ================= */
export const companyInitialValues = {
  _id: "",
  company_name: "",
  companyCode: "",
  companyType: "company",
  tenantSlug: "",
  customDomain: "",
  companyEmail: "",
  managerLevels: 0,
  mobileNo: "",
  workNo: "",
  webLink: "",
  bio: "",
  departments: "",
  primaryThemeColor: DEFAULT_LEARNER_PRIMARY_COLOR,
  verified_email_allowed: false,
  logo: { file: null },
  addressInfo: [
    {
      address: "",
      city: "",
      state: "",
      country: "",
      pinCode: "",
    },
  ],
};

const createCompanyFormValues = (company?: any) => ({
  ...companyInitialValues,
  ...company,
  _id: company?._id || "",
  company_name: company?.company_name || "",
  companyCode: company?.companyCode || "",
  companyType: company?.companyType || "company",
  tenantSlug: company?.tenantSlug || "",
  customDomain: company?.customDomain || "",
  companyEmail: company?.companyEmail || "",
  managerLevels: company?.managerLevels ?? 0,
  mobileNo: company?.mobileNo || "",
  workNo: company?.workNo || "",
  webLink: company?.webLink || "",
  bio: company?.bio || "",
  departments: Array.isArray(company?.departments)
    ? company.departments.join(", ")
    : typeof company?.departments === "string"
    ? company.departments
    : "",
  primaryThemeColor: normalizeHexColor(
    company?.primaryThemeColor,
    DEFAULT_LEARNER_PRIMARY_COLOR
  ),
  verified_email_allowed: Boolean(company?.verified_email_allowed),
  logo: company?.logo
    ? { ...company.logo, file: null }
    : { file: null },
  addressInfo:
    company?.addressInfo?.length
      ? company.addressInfo.map((address: any) => ({
          address: address?.address || "",
          city: address?.city || "",
          state: address?.state || "",
          country: address?.country || "",
          pinCode: address?.pinCode || "",
        }))
      : companyInitialValues.addressInfo,
});

/* ================= FORM ================= */
const CompanyForm = ({ onSubmit, onClose, isLoading, initialValues, submitLabel = "Create Company", lockTenantSettings = false, children }: any) => {
  const [preview, setPreview] = useState<string | null>(null);
  const toast = useToast();



  /* ✅ SAFE PREVIEW */
  const handlePreview = (file: any) => {
    if (file && file instanceof File) {
      const url = URL.createObjectURL(file);
      setPreview(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreview(null);
  };

  const validationSchema = Yup.object({
    company_name: Yup.string()
      .trim()
      .min(2, "Company name should be at least 2 characters")
      .required("Company name is required"),
    companyCode: lockTenantSettings ? Yup.string().optional() :
      Yup.string().trim().min(2, "Company code should be at least 2 characters").required("Company code is required"),
    tenantSlug: lockTenantSettings ? Yup.string().optional() : Yup.string()
      .trim()
      .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only")
      .required("Tenant slug is required"),
    customDomain: Yup.string()
      .trim()
      .test(
        "custom-domain",
        "Enter a valid custom domain",
        (value) =>
          !value ||
          /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i.test(value)
      ),
    companyEmail: Yup.string()
      .trim()
      .email("Enter a valid company email address")
      .required("Company email is required"),
    managerLevels: Yup.number()
      .typeError("Manager levels must be a number")
      .integer("Manager levels must be a whole number")
      .min(0, "Manager levels cannot be negative")
      .max(20, "Manager levels must be 20 or less")
      .required("Manager levels are required"),
    mobileNo: Yup.string()
      .trim()
      .matches(/^[0-9+()\-\s]{7,20}$/, "Enter a valid primary phone number")
      .required("Primary phone number is required"),
    webLink: Yup.string()
      .trim()
      .test(
        "website-url",
        "Enter a valid website URL",
        (value) => !value || Yup.string().url().isValidSync(value)
      ),
    bio: Yup.string()
      .trim()
      .min(10, "Company description should be at least 10 characters")
      .required("Company description is required"),
    departments: Yup.string().trim().optional(),
    primaryThemeColor: Yup.string()
      .matches(/^#(?:[0-9A-Fa-f]{3}){1,2}$/, "Enter a valid hex color")
      .required("Primary theme color is required"),
  });

  return (
    <Formik
      initialValues={createCompanyFormValues(initialValues)}
      enableReinitialize
      validationSchema={validationSchema}
      onSubmit={async (values, helpers) => {
        try {
          await onSubmit(values);
        } catch (error: any) {
          toast({
            title: "Unable to save company",
            description: getApiErrorMessage(error, "Please review the company details and try again."),
            status: "error",
            duration: 5000,
            isClosable: true,
            position: "top-right",
          });
          helpers.setSubmitting(false);
        }
      }}
    >
      {({
        values,
        errors,
        touched,
        submitCount,
        handleBlur,
        handleChange,
        setFieldValue,
        submitForm,
      }: any) => {
        useEffect(() => {
          const cleanup = handlePreview(values?.logo?.file);
          if (!values?.logo?.file) {
            setPreview(values?.logo?.url || null);
          }

          return cleanup;
        }, [values?.logo?.file, values?.logo?.url]);

        const address = values.addressInfo?.[0] || {};
        const slug = slugifyTenant(values.tenantSlug || values.company_name || "");
        const previewUrl = buildTenantPreview(slug, values.customDomain);
        const resolvedThemeColor = normalizeHexColor(
          values.primaryThemeColor,
          DEFAULT_LEARNER_PRIMARY_COLOR
        );
        const previewTextColor = getContrastTextColor(resolvedThemeColor);
        const isManagerHierarchyEnabled = Number(values.managerLevels) > 0;

        const fieldError = (path: string) => getIn(errors, path);
        const showFieldError = (path: string) =>
          Boolean(fieldError(path) && (getIn(touched, path) || submitCount > 0));

        const handleValidatedSubmit = async (event: any) => {
          event.preventDefault();
          await submitForm();
        };

        return (
          <FormikForm onSubmit={handleValidatedSubmit}>
            <Flex direction="column" gap={4}>

              {/* TENANT */}
              <SectionCard title="Tenant Configuration" icon={Globe}>
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
                  <CustomInput
                    label="Company Name"
                    name="company_name"
                    placeholder="Enter company name"
                    value={values.company_name}
                    onBlur={handleBlur}
                    onChange={(e: any) => {
                      handleChange(e);
                      if (!lockTenantSettings && !values.tenantSlug)
                        setFieldValue("tenantSlug", slugifyTenant(e.target.value));
                    }}
                    error={fieldError("company_name")}
                    showError={showFieldError("company_name")}
                  />
                  <CustomInput
                    label="Company Code"
                    name="companyCode"
                    disabled={lockTenantSettings}
                    placeholder="Enter company code"
                    value={values.companyCode}
                    onBlur={handleBlur}
                    onChange={handleChange}
                    error={fieldError("companyCode")}
                    showError={showFieldError("companyCode")}
                  />
                  <CustomInput
                    label="Tenant Slug"
                    name="tenantSlug"
                    disabled={lockTenantSettings}
                    placeholder="Enter tenant slug"
                    value={values.tenantSlug}
                    onBlur={handleBlur}
                    onChange={(e: any) =>
                      setFieldValue("tenantSlug", slugifyTenant(e.target.value))
                    }
                    error={fieldError("tenantSlug")}
                    showError={showFieldError("tenantSlug")}
                  />
                  <CustomInput
                    label="Custom Domain"
                    name="customDomain"
                    disabled={lockTenantSettings}
                    placeholder="portal.example.com"
                    value={values.customDomain}
                    onBlur={handleBlur}
                    onChange={handleChange}
                    error={fieldError("customDomain")}
                    showError={showFieldError("customDomain")}
                  />
                  <FormControl display="flex" alignItems="center" gap={3} minH="64px">
                    <Switch
                      id="managerHierarchyEnabled"
                    isDisabled={lockTenantSettings}
                      colorScheme="blue"
                      isChecked={isManagerHierarchyEnabled}
                      onChange={(event) =>
                        setFieldValue(
                          "managerLevels",
                          event.target.checked ? Math.max(1, Number(values.managerLevels) || 3) : 0
                        )
                      }
                    />
                    <FormLabel htmlFor="managerHierarchyEnabled" mb={0} fontWeight="600">
                      Use manager hierarchy
                    </FormLabel>
                  </FormControl>
                  {isManagerHierarchyEnabled ? (
                    <CustomInput
                      label="Manager Levels"
                      name="managerLevels"
                      disabled={lockTenantSettings}
                      type="number"
                      placeholder="Enter number of manager levels"
                      value={values.managerLevels}
                      onBlur={handleBlur}
                      onChange={handleChange}
                      error={fieldError("managerLevels")}
                      showError={showFieldError("managerLevels")}
                    />
                  ) : null}
                </SimpleGrid>

                <Flex mt={4} gap={3} align="center" wrap="wrap">
                  <Text fontSize="sm">Preview:</Text>
                  <Badge colorScheme="purple" wordBreak="break-all" whiteSpace="normal">{previewUrl || "--"}</Badge>
                  <Badge colorScheme={isManagerHierarchyEnabled ? "blue" : "gray"} flexShrink={0}>
                    {isManagerHierarchyEnabled ? `${values.managerLevels} levels` : "Managers disabled"}
                  </Badge>
                </Flex>
              </SectionCard>

              <SectionCard title="Learner Branding" icon={Palette}>
                <BrandColorField
                  value={resolvedThemeColor}
                  onChange={(nextColor) => setFieldValue("primaryThemeColor", nextColor)}
                  helperText="This applies only to the learner-side portal for now. The admin dashboard keeps its current styling."
                  error={fieldError("primaryThemeColor")}
                  showError={showFieldError("primaryThemeColor")}
                />

                <HStack mt={4} spacing={3} flexWrap="wrap">
                  <Text fontSize="sm">Preview:</Text>
                  <Badge
                    px={4}
                    py={2}
                    borderRadius="full"
                    bg={resolvedThemeColor}
                    color={previewTextColor}
                    textTransform="none"
                  >
                    Learning Portal
                  </Badge>
                  <Badge
                    px={3}
                    py={2}
                    borderRadius="full"
                    variant="outline"
                    borderColor={resolvedThemeColor}
                    color={resolvedThemeColor}
                  >
                    {resolvedThemeColor}
                  </Badge>
                </HStack>
              </SectionCard>

              {/* PROFILE */}
              <SectionCard title="Company Profile" icon={Building2}>
                {preview ? (
                  <Flex direction="column" gap={3}>
                    <Box
                      w="120px"
                      h="120px"
                      borderRadius="lg"
                      overflow="hidden"
                      border="1px solid"
                    >
                      <img
                        src={preview}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </Box>

                    <Button
                      size="sm"
                      colorScheme="red"
                      variant="outline"
                      onClick={() => setFieldValue("logo", { file: null, url: "" })}
                    >
                      Remove Logo
                    </Button>
                  </Flex>
                ) : (
                  <CustomInput
                    type="file-drag"
                    name="logo"
                    accept="image/*"
                    onChange={(e: any) => {
                      const file = e.target.files?.[0];
                      if (file) setFieldValue("logo", { file });
                    }}
                  />
                )}

                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3} mt={4}>
                  <CustomInput
                    label="Company Email"
                    name="companyEmail"
                    placeholder="Enter email address"
                    value={values.companyEmail}
                    onBlur={handleBlur}
                    onChange={handleChange}
                    error={fieldError("companyEmail")}
                    showError={showFieldError("companyEmail")}
                  />
                  <CustomInput
                    label="Primary Phone"
                    name="mobileNo"
                    placeholder="Enter mobile number"
                    value={values.mobileNo}
                    onBlur={handleBlur}
                    onChange={handleChange}
                    error={fieldError("mobileNo")}
                    showError={showFieldError("mobileNo")}
                  />
                  <CustomInput
                    label="Website"
                    name="webLink"
                    placeholder="https://example.com"
                    value={values.webLink}
                    onBlur={handleBlur}
                    onChange={handleChange}
                    error={fieldError("webLink")}
                    showError={showFieldError("webLink")}
                  />
                </SimpleGrid>

                <Box mt={4}>
                  <Checkbox
                    isChecked={Boolean(values.verified_email_allowed)}
                    onChange={(e) =>
                      setFieldValue("verified_email_allowed", e.target.checked)
                    }
                  >
                    Require email verification before activating users
                  </Checkbox>
                </Box>

                <Box mt={4}>
                  <CustomInput
                    label="Departments"
                    name="departments"
                    placeholder="e.g. Engineering, Marketing, HR (comma separated)"
                    value={values.departments}
                    onBlur={handleBlur}
                    onChange={handleChange}
                    error={fieldError("departments")}
                    showError={showFieldError("departments")}
                  />
                </Box>

                <Box mt={4}>
                  <CustomInput
                    label="Description"
                    name="bio"
                    type="textarea"
                    placeholder="Enter company description"
                    value={values.bio}
                    onBlur={handleBlur}
                    onChange={handleChange}
                    error={fieldError("bio")}
                    showError={showFieldError("bio")}
                  />
                </Box>
              </SectionCard>

              {/* ADDRESS */}
              <SectionCard title="Address" icon={MapPin}>
                <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={3}>
                  <GridItem colSpan={2}>
                    <CustomInput
                      label="Street"
                      name="addressInfo[0].address"
                      placeholder="Enter street address"
                      value={address.address}
                      onBlur={handleBlur}
                      onChange={(e: any) =>
                        setFieldValue("addressInfo[0].address", e.target.value)
                      }
                    />
                  </GridItem>

                  <CustomInput
                    label="City"
                    name="addressInfo[0].city"
                    placeholder="Enter city"
                    value={address.city}
                    onBlur={handleBlur}
                    onChange={(e: any) =>
                      setFieldValue("addressInfo[0].city", e.target.value)
                    }
                  />
                  <CustomInput
                    label="State"
                    name="addressInfo[0].state"
                    placeholder="Enter state"
                    value={address.state}
                    onBlur={handleBlur}
                    onChange={(e: any) =>
                      setFieldValue("addressInfo[0].state", e.target.value)
                    }
                  />
                  <CustomInput
                    label="Country"
                    name="addressInfo[0].country"
                    placeholder="Enter country"
                    value={address.country}
                    onBlur={handleBlur}
                    onChange={(e: any) =>
                      setFieldValue("addressInfo[0].country", e.target.value)
                    }
                  />
                  <CustomInput
                    label="Pin Code"
                    name="addressInfo[0].pinCode"
                    placeholder="Enter pin code"
                    value={address.pinCode}
                    onBlur={handleBlur}
                    onChange={(e: any) =>
                      setFieldValue("addressInfo[0].pinCode", e.target.value)
                    }
                  />
                </Grid>
              </SectionCard>

              {children}

              <Divider my={2} />

              {/* ACTIONS */}
              <Flex
                justify={{ base: "center", md: "flex-end" }}
                direction={{ base: "column-reverse", md: "row" }}
                gap={3}
                mt={4}
              >
                <Button type="button" variant="outline" onClick={onClose} h="50px" borderRadius="xl" w={{ base: "100%", md: "auto" }}>
                  Cancel
                </Button>
                <Button type="submit" colorScheme="brand" isLoading={isLoading} h="50px" borderRadius="xl" w={{ base: "100%", md: "auto" }}>
                  {submitLabel}
                </Button>
              </Flex>
            </Flex>
          </FormikForm>
        );
      }}
    </Formik>
  );
};

export default CompanyForm;
export { createCompanyFormValues };
