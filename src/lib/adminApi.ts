import type { AdminSession } from "./auth";
import { clearAdminSession, getAuthorizationHeader } from "./auth";

const ADMIN_API_BASE =
  import.meta.env.VITE_ADMIN_API_BASE ?? "http://localhost:81/admin";

export type LoginRequest = {
  email: string;
  password: string;
};

type LoginResponse = AdminSession;

export type AdminMember = {
  id: number;
  email: string;
  name: string;
  nickname: string;
};

export type AdminMemberListResponse = {
  items: AdminMember[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type FaceCompareResponse = {
  success: boolean;
  similarity?: number;
  result?: string;
  bbox?: number[];
};

const FACE_SIMILARITY_THRESHOLD = Number(
  import.meta.env.VITE_FACE_SIMILARITY_THRESHOLD ?? "0.6",
);

export async function loginAdmin(payload: LoginRequest): Promise<LoginResponse> {
  const response = await fetch(`${ADMIN_API_BASE}/api/admin/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = "로그인에 실패했습니다.";
    try {
      const body = (await response.json()) as { message?: string };
      if (body.message) message = body.message;
    } catch {
      // Ignore parse errors and keep default message.
    }
    throw new Error(message);
  }

  return (await response.json()) as LoginResponse;
}

export async function getAdminMembers(params: { page?: number; size?: number; keyword?: string }) {
  const query = new URLSearchParams();

  if (params.page !== undefined) query.set("page", String(params.page));
  if (params.size !== undefined) query.set("size", String(params.size));
  if (params.keyword) query.set("keyword", params.keyword);

  const authHeader = getAuthorizationHeader();
  const response = await fetch(`${ADMIN_API_BASE}/api/admin/members?${query.toString()}`, {
    method: "GET",
    headers: authHeader ? { Authorization: authHeader } : {},
  });

  if (response.status === 401 || response.status === 403) {
    clearAdminSession();
    window.location.href = "/signin";
    throw new Error("인증이 만료되었습니다. 다시 로그인해주세요.");
  }

  if (!response.ok) {
    throw new Error("회원 목록을 불러오지 못했습니다.");
  }

  return (await response.json()) as AdminMemberListResponse;
}

export async function verifyFace(imageBlob: Blob, email: string) {
  const djangoBase = import.meta.env.VITE_DJANGO_URL;
  if (!djangoBase) {
    throw new Error("VITE_DJANGO_URL 환경변수가 설정되지 않았습니다.");
  }

  const formData = new FormData();
  formData.append("image", imageBlob, "capture.jpg");
  formData.append("email", email);

  const response = await fetch(`${djangoBase}/faceApi/facecompare`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("얼굴 인증 서버 호출에 실패했습니다.");
  }

  return (await response.json()) as FaceCompareResponse;
}

export function isFaceMatch(result: FaceCompareResponse) {
  if (!result.success) return false;

  if (typeof result.similarity === "number") {
    return result.similarity > FACE_SIMILARITY_THRESHOLD;
  }

  return result.result?.trim() === "같은 사람";
}
