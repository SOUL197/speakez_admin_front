import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import Button from "../../components/ui/button/Button";
import { legacyGet } from "../../lib/legacyBackApi";
import type { Notice } from "./types";

export default function NoticeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadNotice() {
      if (!id) return;
      setIsLoading(true);
      setErrorMessage("");
      try {
        const data = await legacyGet<Notice>(`/notice/detail?num=${id}`);
        setNotice(data);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "공지 상세를 불러오지 못했습니다.";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadNotice();
  }, [id]);

  async function handleDelete() {
    if (!id) return;
    const confirmed = window.confirm("해당 공지사항을 삭제할까요?");
    if (!confirmed) return;

    try {
      await legacyGet(`/notice/del?num=${id}`);
      navigate("/notice");
    } catch (error) {
      const message = error instanceof Error ? error.message : "삭제에 실패했습니다.";
      setErrorMessage(message);
    }
  }

  return (
    <>
      <PageMeta title="Notice Detail | SpeakEZ Admin" description="공지 상세" />
      <PageBreadcrumb pageTitle="Notice Detail" />
      <div className="space-y-6">
        <ComponentCard title="공지 상세">
          <div className="mb-4 flex items-center justify-between">
            <Button size="sm" variant="outline" onClick={() => navigate("/notice")}>
              목록으로
            </Button>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => navigate(`/notice/edit/${id}`)}>
                수정
              </Button>
              <Button size="sm" className="bg-error-500 hover:bg-error-600" onClick={() => void handleDelete()}>
                삭제
              </Button>
            </div>
          </div>

          {errorMessage && <p className="mb-4 text-sm text-error-500">{errorMessage}</p>}

          {isLoading ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">로딩 중...</p>
          ) : !notice ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">공지사항을 찾을 수 없습니다.</p>
          ) : (
            <div className="space-y-5">
              <div className="border-b border-gray-200 pb-4 dark:border-white/[0.06]">
                <div className="mb-2 flex items-center gap-2">
                  {notice.n_import === 1 && (
                    <span className="rounded bg-error-50 px-2 py-1 text-xs font-semibold text-error-600 dark:bg-error-500/10 dark:text-error-400">
                      중요 공지
                    </span>
                  )}
                </div>
                <h1 className="text-2xl font-semibold text-gray-800 dark:text-white/90">
                  {notice.n_title}
                </h1>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{notice.n_udate}</p>
              </div>

              <div className="min-h-[240px] whitespace-pre-wrap text-sm leading-7 text-gray-700 dark:text-gray-300">
                {notice.n_content}
              </div>

              <div className="pt-2">
                <Link to="/notice" className="text-sm text-brand-500 hover:underline">
                  목록으로 돌아가기
                </Link>
              </div>
            </div>
          )}
        </ComponentCard>
      </div>
    </>
  );
}
