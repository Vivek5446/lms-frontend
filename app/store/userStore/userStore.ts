import { makeAutoObservable } from "mobx";
import axios from "axios";
import { authStore } from "../authStore/authStore";
class UserStore {
  users: any[] = [];
  availableRoles: string[] = [];
  pagination = {
    page: 1,
    totalPages: 1,
    total: 0,
  };
  loading: boolean = false;
  submitting: boolean = false;
  uploadLoading: boolean = false;
  permissionLoading: boolean = false;
  permissionSaving: boolean = false;
  permissionConfig: any = {
    scope: "company",
    source: "global_default",
    isCustomized: false,
    companyId: "",
    companyName: "",
    catalog: [],
    roles: [],
    rolePermissions: {},
    globalRolePermissions: {},
  };
  user: any = {
    loading : false,
    data : [],
    totalPages : 1
  }
  userSettings: any = {};
  userPreferences: any = {};
  isLoading: boolean = false;
  error: string | null = null;

  stats: any = {
    total: 0,
    active: 0,
    inactive: 0,
    pending: 0,
    otpEnabled: 0
  };

  constructor() {
    makeAutoObservable(this);
  }

  fetchUserSettings = async () => {
    this.isLoading = true;
    try {
      const response = await axios.get("/user/settings");

      this.userSettings = response.data?.settings || {};
    } catch (err: any) {
      this.error = err?.response?.data?.message || "Failed to fetch settings.";
      throw err;
    } finally {
      this.isLoading = false;
    }
  };

  createUser = async (payload: any) => {
    this.isLoading = true;
    try {
      const company = payload.company || payload.companyId || authStore.company;
      const response = await axios.post("/user/create", {
        ...payload,
        company,
      });
      return response;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.isLoading = false;
    }
  };

  createAdmin = async (payload: any) => {
    this.isLoading = true;
    try {
      const company = payload.company || payload.companyId || authStore.company;
      const response = await axios.post("/user/admin/create", {
        ...payload,
        company,
      });
      return response;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.isLoading = false;
    }
  };

  deleteUser = async (payload: any) => {
    try {
      const response = await axios.delete(`/user/profile/${payload?._id}`);
      return response;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
    }
  };

  updateUser = async (payload: any) => {
    this.isLoading = true;
    try {
      const company = payload.company || payload.companyId || authStore.company;
      const response = await axios.put(`/user/profile/${payload._id}`, {
        ...payload,
        company,
      });
      return response;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.isLoading = false;
    }
  };

  toggleUserStatus = async (id: string, isEnabled?: boolean) => {
    this.isLoading = true;
    try {
      const response = await axios.put(`/user/status/${id}`, {
        isEnabled,
      });
      return response;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
        this.isLoading = false;
    }
  };

  updateManagedUserStatus = async (id: string, isEnabled: boolean) => {
    this.submitting = true;
    try {
      const response = await axios.put(`/admin/users/${id}/status`, {
        isEnabled,
      });
      this.users = this.users.map((user: any) =>
        user?._id === id
          ? {
              ...user,
              ...(response?.data?.data?.user || {}),
            }
          : user
      );
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.submitting = false;
    }
  };

  getUserByName = async (payload: any) => {
    try {
      const response = await axios.get(`/user/${payload.name}`);
      return response;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    }
  };

  getUserById = async (id: string) => {
    try {
      const response = await axios.get(`/user/details/${id}`);
      return response;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    }
  };

  getAllUsers = async (payload: any) => {
    this.user.loading = true;
    try {
      const company = payload.company || payload.companyId || authStore.company;
      const response : any = await axios.post("/user", {
        ...payload,
        company,
      });
      this.user.data = response?.data?.data?.data || []
      this.user.totalPages = response?.data?.data?.totalPages || 1
      return response;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.user.loading = false;
    }
  };

  private userRequest = 0;
  private statsRequest = 0;

  fetchUserStats = async (params: any = {}) => {
    const request = ++this.statsRequest;
    try {
      const response: any = await axios.get("/admin/users/stats", { params });
      if (request === this.statsRequest && response?.data?.data) {
        this.stats = response.data.data;
      }
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    }
  };

  fetchUsers = async (params: any = {}) => {
    const request = ++this.userRequest;
    this.loading = true;
    try {
      const response: any = await axios.get("/admin/users", { params });
      if (request !== this.userRequest) return;
      this.users = response?.data?.data?.users || [];
      this.availableRoles = response?.data?.data?.availableRoles || [];
      this.pagination = {
        page: response?.data?.data?.page || 1,
        totalPages: response?.data?.data?.totalPages || 1,
        total: response?.data?.data?.total || 0,
      };
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      if (request === this.userRequest) this.loading = false;
    }
  };

  fetchNotificationUsers = async (companyId: string) => {
    this.loading = true;
    try {
      const response: any = await axios.get("/notification/users", {
        params: { companyId },
      });
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.loading = false;
    }
  };

  sendCompanyNotification = async (payload: any) => {
    this.submitting = true;
    try {
      const response: any = await axios.post("/notification/send", payload);
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.submitting = false;
    }
  };

  createManagedUser = async (payload: any) => {
    this.submitting = true;
    try {
      const response = await axios.post("/admin/users", payload);
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.submitting = false;
    }
  };

  updateManagedUser = async (id: string, payload: any) => {
    this.submitting = true;
    try {
      const response = await axios.put(`/admin/users/${id}`, payload);
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.submitting = false;
    }
  };

  deleteManagedUser = async (id: string) => {
    this.submitting = true;
    try {
      const response = await axios.delete(`/admin/users/${id}`);
      this.users = this.users.filter((user: any) => user?._id !== id);
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.submitting = false;
    }
  };


  uploadUsers = async (file: File, options: any = {}) => {
    this.uploadLoading = true;
    try {
      const formData = new FormData();
      formData.append("file", file);
      Object.entries(options || {}).forEach(([key, value]) => {
        if (value !== undefined && value !== null && `${value}` !== "") {
          formData.append(key, String(value));
        }
      });
      const response = await axios.post("/admin/users/bulk-v2", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const resData = response?.data;
      if (resData?.data?.file) {
        try {
          const byteCharacters = atob(resData.data.file);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
          
          const downloadUrl = window.URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = downloadUrl;
          link.download = resData.data.fileName || "Bulk_Upload_Results.xlsx";
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.URL.revokeObjectURL(downloadUrl);
        } catch (e) {
          console.error("Failed to download results excel", e);
        }
      }

      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.uploadLoading = false;
    }
  };

  downloadBulkUploadTemplate = async (options: any = {}) => {
    try {
      const response = await axios.get("/admin/users/bulk-v2/template", {
        params: options,
        responseType: "blob",
      });

      const disposition = response.headers?.["content-disposition"] || "";
      const match = disposition.match(/filename="?([^"]+)"?/i);
      const fileName = match?.[1] || `bulk-upload-template.xlsx`;
      const blob = new Blob([response.data], {
        type:
          response.data?.type ||
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      return true;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    }
  };

  checkManagedUserExists = async (email: string) => {
    try {
      const response: any = await axios.get("/admin/users", {
        params: {
          search: email,
          page: 1,
          limit: 10,
        },
      });
      const users = response?.data?.data?.users || [];
      const normalizedEmail = String(email || "").trim().toLowerCase();
      return users.some((user: any) => String(user?.email || "").trim().toLowerCase() === normalizedEmail);
    } catch (err: any) {
      return false;
    }
  };

  setPassword = async (payload: { token: string; password: string }) => {
    this.submitting = true;
    try {
      const response = await axios.post("/auth/set-password", payload);
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.submitting = false;
    }
  };

  fetchPermissionConfig = async (
    companyId?: string,
    scope: "global" | "company" = "company"
  ) => {
    this.permissionLoading = true;
    try {
      const params =
        scope === "global"
          ? { scope: "global" }
          : companyId
            ? { companyId }
            : undefined;
      const response = await axios.get("/admin/users/permissions/config", {
        params,
      });
      this.permissionConfig = response?.data?.data || this.permissionConfig;
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.permissionLoading = false;
    }
  };

  updateGlobalRolePermissions = async (
    role: string,
    permissions: Record<string, boolean>
  ) => {
    this.permissionSaving = true;
    try {
      const response = await axios.put(`/admin/users/permissions/global/roles/${role}`, {
        permissions,
      });
      if (response?.data?.data?.rolePermissions) {
        this.permissionConfig = {
          ...this.permissionConfig,
          scope: "global",
          source: "global_default",
          isCustomized: false,
          rolePermissions: response.data.data.rolePermissions,
        };
      }
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.permissionSaving = false;
    }
  };

  updateRolePermissions = async (
    role: string,
    permissions: Record<string, boolean>,
    companyId?: string
  ) => {
    this.permissionSaving = true;
    try {
      const response = await axios.put(`/admin/users/permissions/roles/${role}`, {
        companyId,
        permissions,
      });
      if (response?.data?.data?.rolePermissions) {
        this.permissionConfig = {
          ...this.permissionConfig,
          scope: "company",
          source: response.data.data.source || "company_override",
          isCustomized: Boolean(response.data.data.isCustomized ?? true),
          companyId: response.data.data.companyId || this.permissionConfig.companyId,
          rolePermissions: response.data.data.rolePermissions,
          globalRolePermissions:
            response.data.data.globalRolePermissions ||
            this.permissionConfig.globalRolePermissions,
        };
      }
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.permissionSaving = false;
    }
  };

  resetCompanyPermissions = async (companyId: string) => {
    this.permissionSaving = true;
    try {
      const response = await axios.delete(`/admin/users/permissions/company/${companyId}`);
      if (response?.data?.data) {
        this.permissionConfig = response.data.data;
      }
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.permissionSaving = false;
    }
  };

  updateUserPermissions = async (id: string, permissions: Record<string, boolean>) => {
    this.permissionSaving = true;
    try {
      const response = await axios.put(`/admin/users/${id}/permissions`, {
        permissions,
      });
      const updatedUser = response?.data?.data?.user;
      if (updatedUser?._id) {
        this.users = this.users.map((user) => (user._id === updatedUser._id ? updatedUser : user));
      }
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.permissionSaving = false;
    }
  };

  resetUserPermissions = async (id: string) => {
    this.permissionSaving = true;
    try {
      const response = await axios.delete(`/admin/users/${id}/permissions`);
      const updatedUser = response?.data?.data?.user;
      if (updatedUser?._id) {
        this.users = this.users.map((user) => (user._id === updatedUser._id ? updatedUser : user));
      }
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.permissionSaving = false;
    }
  };

  fetchCourseUsers = async (courseId: string, params: any = {}) => {
    this.loading = true;
    try {
      const response = await axios.get(`/admin/users/courses/${courseId}/users`, { params });
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.loading = false;
    }
  };

  getAdminCompanySettings = async () => {
    this.isLoading = true;
    try {
      const response = await axios.get("/admin/users/company/settings");
      return response?.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err.message);
    } finally {
      this.isLoading = false;
    }
  };

  updateUserSettings = async (settings: any) => {
    this.isLoading = true;
    try {
      const response = await axios.put("/user/settings", settings);

      this.userSettings = response.data?.settings || {};
    } catch (err: any) {
      this.error = err?.response?.data?.message || "Failed to update settings.";
      throw err;
    } finally {
      this.isLoading = false;
    }
  };

  // Update user preferences
  updateUserPreferences = async (preferences: any) => {
    this.isLoading = true;
    try {
      const response = await axios.put("/user/preferences", preferences);

      this.userPreferences = response.data?.preferences || {};
    } catch (err: any) {
      this.error =
        err?.response?.data?.message || "Failed to update preferences.";
      throw err;
    } finally {
      this.isLoading = false;
    }
  };
}

export const userStore = new UserStore();
