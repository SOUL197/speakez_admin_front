import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import Button from "../../components/ui/button/Button";
import Input from "../../components/form/input/InputField";
import { legacyGet } from "../../lib/legacyBackApi";
import type { Notice, NoticeListResponse } from "./types";

export default function NoticeList() {
  const navigate = useNavigate();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadNotices() {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const resp = await legacyGet<NoticeListResponse>(`/notice/list?cPage=${currentPage}`);
        setNotices(resp.data ?? []);
        setTotalPage(resp.totalPages ?? 1);
        setTotalItems(resp.totalItems ?? 0);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "공지 목록을 불러오지 못했습니다.";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadNotices();
  }, [currentPage]);

  const displayItems = useMemo(() => {
    const filtered = searchQuery
      ? notices.filter((notice) =>
          notice.n_title.toLowerCase().includes(searchQuery.toLowerCase()),
        )
      : [...notices];

    if (currentPage === 1) {
      return filtered.sort((a, b) => b.n_import - a.n_import);
    }
    return filtered.filter((notice) => notice.n_import !== 1);
  }, [notices, searchQuery, currentPage]);

  return (
    <>
      <PageMeta title="Notice | SpeakEZ Admin" description="공지사항 관리" />
      <PageBreadcrumb pageTitle="Notice" />
      <div className="space-y-6">
        <ComponentCard title={`공지사항 (${totalItems.toLocaleString()}건)`}>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-sm">
              <Input
                placeholder="제목 검색"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </div>
            <Button size="sm" onClick={() => navigate("/notice/write")}>
              공지 작성
            </Button>
          </div>

          {errorMessage && <p className="mb-4 text-sm text-error-500">{errorMessage}</p>}

          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
            <div className="max-w-full overflow-x-auto">
              <table className="min-w-full">
                <thead className="border-b border-gray-100 dark:border-white/[0.05]">
                  <tr>
                    <th className="px-5 py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                      번호
                    </th>
                    <th className="px-5 py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                      제목
                    </th>
                    <th className="px-5 py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                      등록일
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                  {isLoading ? (
                    <tr>
                      <td colSpan={3} className="px-5 py-4 text-theme-sm text-gray-500">
                        로딩 중...
                      </td>
                    </tr>
                  ) : displayItems.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-5 py-4 text-theme-sm text-gray-500">
                        표시할 공지사항이 없습니다.
                      </td>
                    </tr>
                  ) : (
                    displayItems.map((notice, index) => {
                      const listNum =
                        notice.n_import === 1
                          ? "중요"
                          : totalItems - (currentPage - 1) * 10 - index;

                      return (
                        <tr key={notice.n_num} className="hover:bg-gray-50 dark:hover:bg-white/[0.03]">
                          <td className="px-5 py-4 text-theme-sm text-gray-700 dark:text-gray-300">
                            {listNum}
                          </td>
                          <td className="px-5 py-4 text-theme-sm text-gray-700 dark:text-gray-300">
                            <Link
                              className="hover:text-brand-500"
                              to={`/notice/${notice.n_num}`}
                            >
                              {notice.n_title}
                            </Link>
                          </td>
                          <td className="px-5 py-4 text-theme-sm text-gray-700 dark:text-gray-300">
                            {notice.n_udate}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {totalPage > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                페이지 {currentPage} / {totalPage}
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                >
                  이전
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={currentPage >= totalPage}
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                >
                  다음
                </Button>
              </div>
            </div>
          )}
        </ComponentCard>
      </div>
    </>
  );
}
