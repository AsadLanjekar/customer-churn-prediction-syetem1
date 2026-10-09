/**
 * Centralized API Communication Service for RetentionAI
 * Connects Next.js Frontend to FastAPI Backend & PostgreSQL Persistence Layer
 * Handles timeouts, token injection, normalized errors, and contract validation.
 */

import type {
  CustomerInput,
  PredictionResponse,
  ModelInfoResponse,
  FeatureImportanceResponse,
  HealthResponse,
  ApiValidationError,
  User,
  TokenResponse,
  CustomerResponse,
  CustomerListResponse,
  CustomerCreateInput,
  PredictionRecordResponse,
  PredictionListResponse,
  DashboardAnalyticsResponse,
  AnalyticsOverviewResponse,
} from "../types/index.ts";
import { validatePredictionResponse } from "./validation.ts";

// Base URL resolution from environment variable
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Default request timeout in milliseconds (10 seconds)
const DEFAULT_TIMEOUT_MS = 10000;

// In-memory / storage token state
let activeAuthToken: string | null = null;

if (typeof window !== "undefined") {
  activeAuthToken = localStorage.getItem("retentionai_auth_token");
}

export function setAuthToken(token: string | null) {
  activeAuthToken = token;
  if (typeof window !== "undefined") {
    if (token) {
      localStorage.setItem("retentionai_auth_token", token);
    } else {
      localStorage.removeItem("retentionai_auth_token");
    }
  }
}

export function getAuthToken(): string | null {
  return activeAuthToken;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;
  validationErrors?: ApiValidationError[];
  isTimeout: boolean;
  isNetworkError: boolean;

  constructor(
    message: string,
    status: number,
    options?: {
      details?: unknown;
      validationErrors?: ApiValidationError[];
      isTimeout?: boolean;
      isNetworkError?: boolean;
    }
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = options?.details;
    this.validationErrors = options?.validationErrors;
    this.isTimeout = options?.isTimeout ?? false;
    this.isNetworkError = options?.isNetworkError ?? false;
  }
}

interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, headers = {}, ...restOptions } = options;
  const url = `${API_BASE_URL}${endpoint}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  const authHeaders: Record<string, string> = {};
  if (activeAuthToken) {
    authHeaders["Authorization"] = `Bearer ${activeAuthToken}`;
  }

  try {
    const response = await fetch(url, {
      ...restOptions,
      headers: {
        "Content-Type": "application/json",
        ...authHeaders,
        ...(headers as Record<string, string>),
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      let parsedJson: { detail?: string; errors?: ApiValidationError[] } | null = null;
      try {
        parsedJson = await response.json();
      } catch {
        // Fallback to text if response isn't JSON
      }

      if (response.status === 401) {
        throw new ApiError(
          parsedJson?.detail || "Authentication required. Please log in to access this workspace.",
          401,
          { details: parsedJson }
        );
      }

      if (response.status === 403) {
        throw new ApiError(
          parsedJson?.detail || "Access forbidden. Your account does not have sufficient permissions.",
          403,
          { details: parsedJson }
        );
      }

      if (response.status === 404) {
        throw new ApiError(
          parsedJson?.detail || "The requested resource was not found.",
          404,
          { details: parsedJson }
        );
      }

      if (response.status === 422) {
        const validationErrors: ApiValidationError[] = parsedJson?.errors || [];
        const formattedFields = validationErrors.map((e) => e.field).filter(Boolean);
        const fieldListText = formattedFields.length > 0 ? ` (${formattedFields.join(", ")})` : "";
        const message = `The submitted customer data was rejected by the prediction service${fieldListText}.`;

        throw new ApiError(message, 422, {
          details: parsedJson,
          validationErrors,
        });
      }

      if (response.status === 500) {
        throw new ApiError(
          "The prediction service encountered an internal error. Please try again.",
          500,
          { details: parsedJson?.detail }
        );
      }

      const defaultMsg =
        parsedJson?.detail ||
        `Backend service responded with HTTP ${response.status}: ${response.statusText}`;

      throw new ApiError(defaultMsg, response.status, { details: parsedJson });
    }

    // For 204 No Content
    if (response.status === 204) {
      return null as T;
    }

    return (await response.json()) as T;
  } catch (error: unknown) {
    clearTimeout(timeoutId);

    if (error instanceof ApiError) {
      throw error;
    }

    // Check for AbortController timeout
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError(
        "The prediction service is taking too long to respond. Please try again.",
        408,
        { isTimeout: true }
      );
    }

    // Generic network failure
    throw new ApiError(
      `Unable to reach the prediction service. Check that the FastAPI backend is running at ${API_BASE_URL}.`,
      0,
      { isNetworkError: true, details: error }
    );
  }
}

export const apiService = {
  // -----------------------------------------------------------------
  // System Health & ML Metadata (Unprotected)
  // -----------------------------------------------------------------
  async checkHealth(): Promise<HealthResponse> {
    return request<HealthResponse>("/health", { timeoutMs: 5000 });
  },

  async getModelInfo(): Promise<ModelInfoResponse> {
    return request<ModelInfoResponse>("/api/model-info");
  },

  async getFeatureImportance(): Promise<FeatureImportanceResponse> {
    return request<FeatureImportanceResponse>("/api/model/feature-importance");
  },

  // -----------------------------------------------------------------
  // Machine Learning Inference & Persistence
  // -----------------------------------------------------------------
  async predictChurn(payload: CustomerInput, customerId?: string): Promise<PredictionResponse> {
    const query = customerId ? `?customer_id=${encodeURIComponent(customerId)}` : "";
    const rawResponse = await request<unknown>(`/api/predict${query}`, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    try {
      return validatePredictionResponse(rawResponse);
    } catch (valErr: unknown) {
      throw new ApiError(
        (valErr as Error).message || "The prediction service returned a malformed response.",
        502,
        { details: rawResponse }
      );
    }
  },

  // -----------------------------------------------------------------
  // Authentication & Session Management
  // -----------------------------------------------------------------
  async login(email: string, password: string): Promise<TokenResponse> {
    const data = await request<TokenResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(data.access_token);
    return data;
  },

  async register(payload: {
    username: string;
    email: string;
    password: string;
    role?: "ADMIN" | "ANALYST";
  }): Promise<User> {
    return request<User>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getCurrentUser(): Promise<User> {
    return request<User>("/api/auth/me");
  },

  logout(): void {
    setAuthToken(null);
  },

  // -----------------------------------------------------------------
  // Customer Management (Protected)
  // -----------------------------------------------------------------
  async getCustomers(page = 1, pageSize = 15, search?: string): Promise<CustomerListResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      page_size: pageSize.toString(),
    });
    if (search) params.append("search", search);
    return request<CustomerListResponse>(`/api/customers?${params.toString()}`);
  },

  async getCustomerById(customerId: string): Promise<CustomerResponse> {
    return request<CustomerResponse>(`/api/customers/${encodeURIComponent(customerId)}`);
  },

  async createCustomer(data: CustomerCreateInput): Promise<CustomerResponse> {
    return request<CustomerResponse>("/api/customers", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async updateCustomer(customerId: string, data: Partial<CustomerInput>): Promise<CustomerResponse> {
    return request<CustomerResponse>(`/api/customers/${encodeURIComponent(customerId)}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async deleteCustomer(customerId: string): Promise<void> {
    return request<void>(`/api/customers/${encodeURIComponent(customerId)}`, {
      method: "DELETE",
    });
  },

  // -----------------------------------------------------------------
  // Prediction History (Protected)
  // -----------------------------------------------------------------
  async getPredictionHistory(
    page = 1,
    pageSize = 15,
    customerId?: string,
    riskLevel?: string
  ): Promise<PredictionListResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      page_size: pageSize.toString(),
    });
    if (customerId) params.append("customer_id", customerId);
    if (riskLevel) params.append("risk_level", riskLevel);
    return request<PredictionListResponse>(`/api/predictions?${params.toString()}`);
  },

  async getSinglePrediction(id: number): Promise<PredictionRecordResponse> {
    return request<PredictionRecordResponse>(`/api/predictions/${id}`);
  },

  async getCustomerPredictions(customerId: string, page = 1, pageSize = 15): Promise<PredictionListResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      page_size: pageSize.toString(),
    });
    return request<PredictionListResponse>(
      `/api/customers/${encodeURIComponent(customerId)}/predictions?${params.toString()}`
    );
  },

  // -----------------------------------------------------------------
  // Real Database Analytics (Protected)
  // -----------------------------------------------------------------
  async getDashboardAnalytics(): Promise<DashboardAnalyticsResponse> {
    return request<DashboardAnalyticsResponse>("/api/analytics/dashboard");
  },

  async getAnalyticsOverview(): Promise<AnalyticsOverviewResponse> {
    return request<AnalyticsOverviewResponse>("/api/analytics/overview");
  },
};
