import { UpdateAssetResponsibilityDto } from "./../../../backend/src/dto/asset.dto";
import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/auth/login";
      }
    }
    return Promise.reject(error);
  },
);

export const userApi = {
  login: (data: { username: string; password: string }) =>
    api.post("/users/login", data),
  register: (data: any) => api.post("/users/register", data),
  logout: () => api.post("/users/logout"),
  changePassword: (
    userId: string,
    data: { oldPassword: string; newPassword: string },
  ) => api.post(`/users/${userId}/change-password`, data),
  getCurrentUser: (userId: string) => api.get(`/users/${userId}`),
  getAll: () => api.get("/users"),
  getOne: (id: string) => api.get(`/users/${id}`),
  create: (data: any) => api.post("/users", data),
  update: (id: string, data: any) => api.patch(`/users/${id}`, data),
  delete: (id: string) => api.delete(`/users/${id}`),
  getPermissions: (id: string) => api.get(`/users/${id}/permissions`),
  addRole: (id: string, data: { roleId: string }) =>
    api.post(`/users/${id}/permissions`, data),
  getActivityLogs: (id: string) => api.get(`/users/${id}/activity-logs`),
  createActivityLog: (id: string, data: any) =>
    api.post(`/users/${id}/activity-logs`, data),
};

export const rolePermissionApi = {
  getAll: () => api.get("/role-permissions"),
  getByRole: (role: string) => api.get(`/role-permissions/role/${role}`),
  create: (data: any) => api.post("/role-permissions", data),
  delete: (roleId: string, permissionId: string) =>
    api.delete(`/role-permissions/${roleId}/${permissionId}`),
  seed: () => api.post("/role-permissions/seed"),
  getRoles: () => api.get("/role-permissions/roles"),
  getRoleById: (id: string) => api.get(`/role-permissions/roles/${id}`),
  createRole: (data: any) => api.post("/role-permissions/roles", data),
  updateRole: (id: string, data: any) =>
    api.put(`/role-permissions/roles/${id}`, data),
  deleteRole: (id: string) => api.delete(`/role-permissions/roles/${id}`),
  getPermissions: () => api.get("/role-permissions/permissions"),
  createPermission: (data: any) =>
    api.post("/role-permissions/permissions", data),
  updatePermission: (id: string, data: any) =>
    api.put(`/role-permissions/permissions/${id}`, data),
  deletePermission: (id: string) =>
    api.delete(`/role-permissions/permissions/${id}`),
};

export const activityLogApi = {
  getAll: () => api.get("/activity-logs"),
};

export const assetTypeApi = {
  getAll: () => api.get("/asset-types"),
  getOne: (id: string) => api.get(`/asset-types/${id}`),
  create: (data: any) => api.post("/asset-types", data),
  update: (id: string, data: any) => api.patch(`/asset-types/${id}`, data),
  delete: (id: string) => api.delete(`/asset-types/${id}`),
};

export const locationApi = {
  getAll: () => api.get("/locations"),
  getOne: (id: string) => api.get(`/locations/${id}`),
  create: (data: any) => api.post("/locations", data),
  update: (id: string, data: any) => api.patch(`/locations/${id}`, data),
  delete: (id: string) => api.delete(`/locations/${id}`),
};

export const unitKerjaApi = {
  getAll: () => api.get("/unit-kerja"),
  getOne: (id: string) => api.get(`/unit-kerja/${id}`),
  create: (data: any) => api.post("/unit-kerja", data),
  update: (id: string, data: any) => api.patch(`/unit-kerja/${id}`, data),
  delete: (id: string) => api.delete(`/unit-kerja/${id}`),
};

export const jenisDokumenApi = {
  getAll: () => api.get("/jenis-dokumen"),
  getOne: (id: string) => api.get(`/jenis-dokumen/${id}`),
  create: (data: any) => api.post("/jenis-dokumen", data),
  update: (id: string, data: any) => api.patch(`/jenis-dokumen/${id}`, data),
  delete: (id: string) => api.delete(`/jenis-dokumen/${id}`),
};

export const jenisMaintenanceApi = {
  getAll: () => api.get("/jenis-maintenance"),
  getOne: (id: string) => api.get(`/jenis-maintenance/${id}`),
  create: (data: any) => api.post("/jenis-maintenance", data),
  update: (id: string, data: any) =>
    api.patch(`/jenis-maintenance/${id}`, data),
  delete: (id: string) => api.delete(`/jenis-maintenance/${id}`),
};

export const assetApi = {
  getAll: (filters?: any) => api.get("/assets", { params: filters }),
  getOne: (id: string) => api.get(`/assets/${id}`),
  create: (data: any) => api.post("/assets", data),
  update: (id: string, data: any) => api.patch(`/assets/${id}`, data),
  delete: (id: string) => api.delete(`/assets/${id}`),
  deleteSpecDetail: (id: string) => api.delete(`/spec-detail/${id}`),
  getLifecycle: (id: string) => api.get(`/assets/${id}/lifecycle`),
  getMaintenance: (id: string) => api.get(`/assets/${id}/maintenance`),
  getMutations: (id: string) => api.get(`/assets/${id}/mutations`),
  getResponsibilities: (id: string) =>
    api.get(`/assets/${id}/responsibilities`),
  createResponsibility: (assetId: string, payload: any) =>
    api.post(`/assets/${assetId}/responsibilities`, payload),
  updateResponsibility: (responsibilityId: string, payload: any) =>
    api.put(`/assets/responsibilities/${responsibilityId}`, payload),
  getDocuments: (id: string) => api.get(`/assets/${id}/documents`),
  getPlacement: (id: string) => api.get(`/assets/${id}/placement`),
  createPlacement: (id: string, data: any) =>
    api.post(`/assets/${id}/placement`, data),
  updatePlacement: (id: string, placementId: string, data: any) =>
    api.patch(`/assets/${id}/placement/${placementId}`, data),
  deletePlacement: (id: string, placementId: string) =>
    api.delete(`/assets/${id}/placement/${placementId}`),
  getPlacementHistory: (id: string) =>
    api.get(`/assets/${id}/placement-history`),
  moveAsset: (
    id: string,
    data: {
      fromLocationId: string;
      toLocationId: string;
      tanggalPindah: string;
      catatan?: string;
    },
  ) => api.post(`/assets/${id}/move`, data),
};

export const assetLifecycleApi = {
  create: (data: any) => api.post("/asset-lifecycle", data),
  update: (id: string, data: any) => api.patch(`/asset-lifecycle/${id}`, data),
  delete: (id: string) => api.delete(`/asset-lifecycle/${id}`),
};

export const assetMaintenanceApi = {
  create: (data: any) => api.post("/asset-maintenance", data),
  update: (id: string, data: any) =>
    api.patch(`/asset-maintenance/${id}`, data),
  delete: (id: string) => api.delete(`/asset-maintenance/${id}`),
};

export const assetMutationApi = {
  create: (data: any) => api.post("/asset-mutations", data),
  update: (id: string, data: any) => api.patch(`/asset-mutations/${id}`, data),
  delete: (id: string) => api.delete(`/asset-mutations/${id}`),
};

export const assetDocumentApi = {
  create: (data: any) =>
    api.post("/asset-documents", data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),
  update: (id: string, data: any) =>
    api.patch(`/asset-documents/${id}`, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),
  delete: (id: string) => api.delete(`/asset-documents/${id}`),
  download: async (id: string) => {
    const response = await api.get(`/asset-documents/${id}/download`, {
      responseType: "blob",
    });

    const disposition = response.headers["content-disposition"];
    let fileName = "dokumen-asset";

    if (disposition) {
      const match = disposition.match(/filename="(.+)"/);
      if (match?.[1]) fileName = match[1];
    }

    const url = window.URL.createObjectURL(response.data);

    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();

    window.URL.revokeObjectURL(url);
  },
};

export default api;
