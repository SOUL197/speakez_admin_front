import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import Input from "../../components/form/input/InputField";
import Button from "../../components/ui/button/Button";
import { legacyGet, legacyPost } from "../../lib/legacyBackApi";
import type { Notice } from "./types";

export default function NoticeWrite() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isImportant, setIsImportant] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const isEditMode = Boolean(id);

  useEffect(() => {
    async function loadDetail() {
      if (!id) return;
      setIsLoading(true);
      setErrorMessage("");
      try {
        const data = await legacyGet<Notice>(`/notice/detail?num=${id}`);
        setTitle(data.n_title);
        setContent(data.n_content);
        setIsImportant(data.n_import === 1);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "수정할 공지를 불러오지 못했습니다.";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadDetail();
  }, [id]);

  async function handleSave() {
    if (!title.trim() || !content.trim()) {
      setErrorMessage("제목과 내용을 모두 입력해 주세요.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const payload = {
        n_title: title.trim(),
        n_content: content.trim(),
        n_import: isImportant ? 1 : 0,
      };

      if (isEditMode) {
        await legacyPost("/notice/edit", { ...payload, n_num: id });
      } else {
        await legacyPost("/notice/add", payload);
      }
      navigate("/notice");
    } catch (error) {
      const message = error instanceof Error ? error.message : "저장에 실패했습니다.";
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <PageMeta
        title={`${isEditMode ? "Edit Notice" : "Write Notice"} | SpeakEZ Admin`}
        description="공지사항 작성 및 수정"
      />
      <PageBreadcrumb pageTitle={isEditMode ? "Edit Notice" : "Write Notice"} />
      <div className="space-y-6">
        <ComponentCard title={isEditMode ? "공지 수정" : "공지 작성"}>
          {errorMessage && <p className="mb-4 text-sm text-error-500">{errorMessage}</p>}

          <div className="space-y-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-error-500">
              <input
                type="checkbox"
                checked={isImportant}
                onChange={(event) => setIsImportant(event.target.checked)}
                className="h-4 w-4"
              />
              중요 공지로 등록
            </label>

            <Input
              placeholder="공지 제목"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />

            <textarea
              rows={16}
              placeholder="공지 내용을 입력해 주세요."
              value={content}
              onChange={(event) => setContent(event.target.value)}
              className="h-auto w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30"
            />
          </div>

          <div className="mt-5 flex items-center justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => navigate(-1)} disabled={isLoading}>
              취소
            </Button>
            <Button size="sm" onClick={() => void handleSave()} disabled={isLoading}>
              {isLoading ? "저장 중..." : isEditMode ? "수정 저장" : "작성 완료"}
            </Button>
          </div>
        </ComponentCard>
      </div>
    </>
  );
}
