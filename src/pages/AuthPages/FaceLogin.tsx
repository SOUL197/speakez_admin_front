import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import Button from "../../components/ui/button/Button";
import {
  clearPendingAdminSession,
  getAdminSession,
  getPendingAdminSession,
  saveAdminSession,
} from "../../lib/auth";
import { isFaceMatch, verifyFace } from "../../lib/adminApi";

export default function FaceLogin() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [resultMessage, setResultMessage] = useState("");

  const pending = getPendingAdminSession();
  const authed = getAdminSession();

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }

  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        setErrorMessage("카메라를 사용할 수 없습니다. 브라우저 권한을 확인해주세요.");
      }
    }

    void startCamera();

    return () => {
      stopCamera();
    };
  }, []);

  if (authed) {
    return <Navigate to="/" replace />;
  }

  if (!pending) {
    return <Navigate to="/signin" replace />;
  }

  const pendingSession = pending;

  function cancelFaceLogin() {
    stopCamera();
    clearPendingAdminSession();
    navigate("/signin");
  }

  function startCountdown() {
    if (countdown !== null || isLoading) return;
    setErrorMessage("");
    setResultMessage("");
    let counter = 3;
    setCountdown(counter);
    const timer = setInterval(() => {
      counter -= 1;
      if (counter <= 0) {
        clearInterval(timer);
        setCountdown(null);
        void captureAndVerify();
      } else {
        setCountdown(counter);
      }
    }, 1000);
  }

  async function captureAndVerify() {
    if (!videoRef.current) return;
    setIsLoading(true);
    setErrorMessage("");
    setResultMessage("");

    try {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("카메라 캡처에 실패했습니다.");

      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => {
          if (b) resolve(b);
          else reject(new Error("이미지 생성에 실패했습니다."));
        }, "image/jpeg");
      });

      const result = await verifyFace(blob, pendingSession.email);

      if (isFaceMatch(result)) {
        stopCamera();
        saveAdminSession(pendingSession);
        clearPendingAdminSession();
        navigate("/", { replace: true });
      } else {
        const similarityText =
          typeof result.similarity === "number"
            ? ` (similarity: ${result.similarity.toFixed(4)})`
            : "";
        setResultMessage(
          (result.result || "얼굴이 일치하지 않습니다. 다시 시도해주세요.") +
            similarityText,
        );
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "얼굴 인증에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <PageMeta
        title="Face Login | SpeakEZ Admin"
        description="SpeakEZ 관리자 얼굴 인증"
      />
      <AuthLayout>
        <div className="mx-auto w-full max-w-md py-4">
          <h1 className="mb-2 text-title-sm font-semibold text-gray-800 dark:text-white/90 sm:text-title-md">
            Face Login
          </h1>
          <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
            {pendingSession.email} 계정으로 얼굴 인증을 진행합니다.
          </p>

          <div className="relative overflow-hidden rounded-xl bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-[360px] w-full object-cover"
            />

            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[220px] w-[170px] -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 border-red-500 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />

            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <span className="text-6xl font-bold text-yellow-400">{countdown}</span>
              </div>
            )}

            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                <span className="text-sm text-white">얼굴 분석 중...</span>
              </div>
            )}
          </div>

          {errorMessage && <p className="mt-3 text-sm text-error-500">{errorMessage}</p>}
          {resultMessage && <p className="mt-3 text-sm text-warning-600">{resultMessage}</p>}

          <div className="mt-4 flex gap-2">
            <Button className="w-full" size="sm" onClick={startCountdown} disabled={isLoading}>
              얼굴 인증 시작
            </Button>
            <Button className="w-full" size="sm" variant="outline" onClick={cancelFaceLogin}>
              취소
            </Button>
          </div>
        </div>
      </AuthLayout>
    </>
  );
}
