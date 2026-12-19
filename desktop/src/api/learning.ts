import { desktopApiClient } from "./client";
import {
  DashboardOverviewResponse,
  EnrolledCourseSummary,
  CoursePlayerResponse,
  ToggleProgressResult,
  LessonResourceDownloadResponse,
  StudentProfileData,
} from "../types/learning";

interface TrpcSuccessResponse<T> {
  result: {
    data: {
      json: T;
    };
  };
}

function unwrapTrpcResponse<T>(response: any): T {
  if (response?.result?.data?.json !== undefined) {
    return response.result.data.json as T;
  }
  if (response?.error?.message) {
    throw new Error(response.error.message);
  }
  return response as T;
}

export const learningApi = {
  /**
   * Fetches student dashboard overview metrics, active courses, and upcoming schedule.
   */
  async getDashboardOverview(): Promise<DashboardOverviewResponse> {
    const raw = await desktopApiClient<TrpcSuccessResponse<DashboardOverviewResponse>>(
      "/api/trpc/learning.getDashboardOverview"
    );
    return unwrapTrpcResponse<DashboardOverviewResponse>(raw);
  },

  /**
   * Fetches all courses enrolled by the authenticated student.
   */
  async getEnrolledCourses(): Promise<EnrolledCourseSummary[]> {
    const raw = await desktopApiClient<TrpcSuccessResponse<EnrolledCourseSummary[]>>(
      "/api/trpc/learning.getEnrolledCourses"
    );
    return unwrapTrpcResponse<EnrolledCourseSummary[]>(raw);
  },

  /**
   * Fetches full course player state: curriculum outline, current lesson content, and progress.
   */
  async getCoursePlayer(
    enrollmentId: string,
    lessonId?: string
  ): Promise<CoursePlayerResponse> {
    const inputPayload = {
      json: {
        enrollmentId,
        ...(lessonId ? { lessonId } : {}),
      },
    };
    const queryParam = encodeURIComponent(JSON.stringify(inputPayload));
    const path = `/api/trpc/learning.getCoursePlayer?input=${queryParam}`;

    const raw = await desktopApiClient<TrpcSuccessResponse<CoursePlayerResponse>>(path);
    return unwrapTrpcResponse<CoursePlayerResponse>(raw);
  },

  /**
   * Toggles the completion state of a lesson for an active enrollment.
   */
  async toggleLessonComplete(
    enrollmentId: string,
    lessonId: string,
    isCompleted: boolean
  ): Promise<ToggleProgressResult> {
    const body = {
      json: {
        enrollmentId,
        lessonId,
        isCompleted,
      },
    };

    const raw = await desktopApiClient<TrpcSuccessResponse<ToggleProgressResult>>(
      "/api/trpc/learning.toggleLessonComplete",
      {
        method: "POST",
        body: JSON.stringify(body),
      }
    );
    return unwrapTrpcResponse<ToggleProgressResult>(raw);
  },

  /**
   * Requests a temporary (5-minute) presigned download URL for private lesson resources (PDF/Doc).
   */
  async getLessonResourceDownloadUrl(
    enrollmentId: string,
    lessonId: string
  ): Promise<LessonResourceDownloadResponse> {
    const body = {
      json: {
        enrollmentId,
        lessonId,
      },
    };

    const raw = await desktopApiClient<TrpcSuccessResponse<LessonResourceDownloadResponse>>(
      "/api/trpc/learning.getLessonResourceDownloadUrl",
      {
        method: "POST",
        body: JSON.stringify(body),
      }
    );
    return unwrapTrpcResponse<LessonResourceDownloadResponse>(raw);
  },

  /**
   * Fetches student ID card details and profile info.
   */
  async getMyIdCard(): Promise<StudentProfileData> {
    const raw = await desktopApiClient<TrpcSuccessResponse<StudentProfileData>>(
      "/api/trpc/learning.getMyIdCard"
    );
    return unwrapTrpcResponse<StudentProfileData>(raw);
  },
};
