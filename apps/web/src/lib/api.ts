import type { CoursePackDetail, CoursePackSummary } from "@typequest/shared";
import { API_BASE_URL } from "@/config";

interface ApiEnvelope<T> {
  data: T;
}

interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
  };
}

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      signal,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiError("连接不到课程服务，请确认 API 已启动", 0);
  }

  if (!response.ok) {
    let message = "请求课程失败";
    try {
      const body = (await response.json()) as ApiErrorBody;
      message = body.error?.message ?? message;
    } catch {
      // ignore malformed error body
    }
    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
}

export async function fetchCoursePacks(
  signal?: AbortSignal,
): Promise<CoursePackSummary[]> {
  const body = await getJson<ApiEnvelope<CoursePackSummary[]>>(
    "/api/course-packs",
    signal,
  );
  return body.data;
}

export async function fetchCoursePack(
  packId: string,
  signal?: AbortSignal,
): Promise<CoursePackDetail> {
  const body = await getJson<ApiEnvelope<CoursePackDetail>>(
    `/api/course-packs/${encodeURIComponent(packId)}`,
    signal,
  );
  return body.data;
}
