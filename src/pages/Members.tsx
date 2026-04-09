import { useEffect, useState } from "react";
import PageMeta from "../components/common/PageMeta";
import PageBreadcrumb from "../components/common/PageBreadCrumb";
import ComponentCard from "../components/common/ComponentCard";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../components/ui/table";
import Input from "../components/form/input/InputField";
import Button from "../components/ui/button/Button";
import { getAdminMembers, type AdminMember } from "../lib/adminApi";

export default function Members() {
  const [members, setMembers] = useState<AdminMember[]>([]);
  const [page, setPage] = useState(0);
  const [size] = useState(20);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadMembers() {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const response = await getAdminMembers({ page, size, keyword });
        setMembers(response.items);
        setTotalPages(response.totalPages);
        setTotalElements(response.totalElements);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "회원 목록을 불러오지 못했습니다.";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadMembers();
  }, [page, size, keyword]);

  function onSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(0);
    setKeyword(keywordInput.trim());
  }

  return (
    <>
      <PageMeta
        title="Members | SpeakEZ Admin"
        description="SpeakEZ 관리자 회원 목록"
      />
      <PageBreadcrumb pageTitle="회원 관리" />
      <div className="space-y-6">
        <ComponentCard title={`회원 목록 (${totalElements.toLocaleString()}명)`}>
          <form onSubmit={onSearchSubmit} className="mb-4 flex flex-col gap-3 sm:flex-row">
            <div className="w-full sm:max-w-sm">
              <Input
                placeholder="이메일 또는 이름 검색"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
              />
            </div>
            <div>
              <Button size="sm" disabled={isLoading}>
                검색
              </Button>
            </div>
          </form>

          {errorMessage && <p className="mb-4 text-sm text-error-500">{errorMessage}</p>}

          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
            <div className="max-w-full overflow-x-auto">
              <Table>
                <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                  <TableRow>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      회원번호
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      이메일
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      이름
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      닉네임
                    </TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                  {isLoading ? (
                    <TableRow>
                      <TableCell className="px-5 py-4 text-theme-sm text-gray-500" colSpan={4}>
                        로딩 중...
                      </TableCell>
                    </TableRow>
                  ) : members.length === 0 ? (
                    <TableRow>
                      <TableCell className="px-5 py-4 text-theme-sm text-gray-500" colSpan={4}>
                        조회된 회원이 없습니다.
                      </TableCell>
                    </TableRow>
                  ) : (
                    members.map((member) => (
                      <TableRow key={member.id}>
                        <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                          {member.id}
                        </TableCell>
                        <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                          {member.email}
                        </TableCell>
                        <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                          {member.name || "-"}
                        </TableCell>
                        <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                          {member.nickname || "-"}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              페이지 {page + 1} / {Math.max(totalPages, 1)}
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page <= 0 || isLoading} onClick={() => setPage(page - 1)}>
                이전
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page + 1 >= totalPages || isLoading}
                onClick={() => setPage(page + 1)}
              >
                다음
              </Button>
            </div>
          </div>
        </ComponentCard>
      </div>
    </>
  );
}

