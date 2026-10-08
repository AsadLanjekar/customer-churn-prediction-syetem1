/**
 * Centralized API Communication Service for RetentionAI
 * Connects Next.js Frontend to FastAPI Backend (Port 8000)
 * Handles timeouts, normalized error modeling, and response contract validation.
 */

import type {
  CustomerInput,
  PredictionResponse,
  ModelInfoResponse,
  FeatureImportanceResponse,
  HealthResponse,
  ApiValidationError,
} from "../types/index.ts";
import { validatePredictionResponse } from "./validation.ts";

// Base URL resolution from environment variable
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Default request timeout in milliseconds (10 seconds)
const DEFAULT_TIMEOUT_MS = 10000;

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
  const { timeoutMs = DEFAULT_TIMEOUT_MS, headers, ...restOptions } = options;
  const url = `${API_BASE_URL}${endpoint}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      ...restOptions,
      headers: {
        "Content-Type": "application/json",
        ...headers,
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

    // Generic network failure (e.g. backend offline, DNS failure, CORS blocked)
    throw new ApiError(
      `Unable to reach the prediction service. Check that the FastAPI backend is running at ${API_BASE_URL}.`,
      0,
      { isNetworkError: true, details: error }
    );
  }
}

export const apiService = {
  /**
   * Check backend availability and ML model loading state
   */
  async checkHealth(): Promise<HealthResponse> {
    return request<HealthResponse>("/health", { timeoutMs: 5000 });
  },

  /**
   * Submit exactly 19 customer features for churn risk inference
   * Strictly validates response contract before resolving.
   */
  async predictChurn(payload: CustomerInput): Promise<PredictionResponse> {
    const rawResponse = await request<unknown>("/api/predict", {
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

  /**
   * Retrieve authoritative Phase 1 model performance metrics
   */
  async getModelInfo(): Promise<ModelInfoResponse> {
    return request<ModelInfoResponse>("/api/model-info");
  },

  /**
   * Retrieve top 10 global predictive feature weights
   */
  async getFeatureImportance(): Promise<FeatureImportanceResponse> {
    return request<FeatureImportanceResponse>("/api/model/feature-importance");
  },
};
