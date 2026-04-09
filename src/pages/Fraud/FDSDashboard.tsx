import { useEffect, useState } from "react";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import Button from "../../components/ui/button/Button";
import { legacyGet, legacyPost } from "../../lib/legacyBackApi";

type Transaction = {
  order_num: string;
  payment_email: string;
  amount: number;
  created_time: string;
};

type AnalyzeResponse = {
  is_fraud: boolean;
  fraud_probability: number;
};

type AnalysisResult = {
  isFraud: boolean;
  prob: number;
};

export default function FDSDashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState<"normal" | "abnormal" | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function fetchTransactions() {
    setIsLoadingList(true);
    setErrorMessage("");
    try {
      const data = await legacyGet<Transaction[]>("/api/fraud/transactions");
      setTransactions(data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "거래 목록을 불러오지 못했습니다.";
      setErrorMessage(message);
    } finally {
      setIsLoadingList(false);
    }
  }

  useEffect(() => {
    void fetchTransactions();
  }, []);

  async function handleGenerateMock(type: "normal" | "abnormal") {
    setIsGenerating(type);
    setErrorMessage("");
    try {
      await legacyPost("/api/fraud/create-mock", { type });
      await fetchTransactions();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "테스트 거래 생성에 실패했습니다.";
      setErrorMessage(message);
    } finally {
      setIsGenerating(null);
    }
  }

  async function handleAnalyze() {
    if (!selectedTx) return;

    setIsAnalyzing(true);
    setErrorMessage("");
    setResult(null);
    try {
      const data = await legacyPost<AnalyzeResponse>("/api/fraud/analyze", {
        order_num: selectedTx.order_num,
      });
      setResult({
        isFraud: data.is_fraud,
        prob: data.fraud_probability,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "AI 분석에 실패했습니다.";
      setErrorMessage(message);
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <>
      <PageMeta title="FDS Dashboard | SpeakEZ Admin" description="이상거래 분석 관리 화면" />
      <PageBreadcrumb pageTitle="FDS Dashboard" />
      <div className="space-y-6">
        <ComponentCard title="이상거래 모니터링">
          <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
            <Button
              size="sm"
              onClick={() => void handleGenerateMock("normal")}
              disabled={Boolean(isGenerating)}
            >
              정상 거래 생성
            </Button>
            <Button
              size="sm"
              className="bg-error-500 hover:bg-error-600"
              onClick={() => void handleGenerateMock("abnormal")}
              disabled={Boolean(isGenerating)}
            >
              이상 거래 생성
            </Button>
          </div>

          {errorMessage && <p className="mb-4 text-sm text-error-500">{errorMessage}</p>}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-gray-200 p-3 dark:border-white/[0.05]">
              <p className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">거래 목록</p>
              <div className="max-h-[520px] space-y-2 overflow-y-auto">
                {isLoadingList && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">목록 로딩 중...</p>
                )}
                {!isLoadingList && transactions.length === 0 && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    거래 데이터가 없습니다.
                  </p>
                )}
                {transactions.map((tx) => (
                  <button
                    key={tx.order_num}
                    type="button"
                    onClick={() => {
                      setSelectedTx(tx);
                      setResult(null);
                    }}
                    className={`w-full rounded-lg border p-3 text-left transition ${
                      selectedTx?.order_num === tx.order_num
                        ? "border-brand-300 bg-brand-50 dark:border-brand-700 dark:bg-brand-500/10"
                        : "border-gray-200 bg-white hover:bg-gray-50 dark:border-white/[0.08] dark:bg-transparent dark:hover:bg-white/[0.03]"
                    }`}
                  >
                    <p className="text-sm font-semibold text-gray-800 dark:text-white/90">{tx.order_num}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{tx.payment_email}</p>
                    <p className="text-sm font-medium text-brand-500">{tx.amount.toLocaleString()}원</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 p-4 dark:border-white/[0.05] lg:col-span-2">
              {!selectedTx ? (
                <p className="py-20 text-center text-sm text-gray-500 dark:text-gray-400">
                  왼쪽 목록에서 분석할 거래를 선택하세요.
                </p>
              ) : (
                <div className="space-y-5">
                  <div>
                    <p className="text-lg font-semibold text-gray-800 dark:text-white/90">거래 상세</p>
                    <div className="mt-3 space-y-1 text-sm text-gray-600 dark:text-gray-300">
                      <p>
                        <span className="font-medium">주문번호:</span> {selectedTx.order_num}
                      </p>
                      <p>
                        <span className="font-medium">결제 이메일:</span> {selectedTx.payment_email}
                      </p>
                      <p>
                        <span className="font-medium">결제 금액:</span>{" "}
                        {selectedTx.amount.toLocaleString()}원
                      </p>
                      <p>
                        <span className="font-medium">생성 시각:</span>{" "}
                        {selectedTx.created_time || "-"}
                      </p>
                    </div>
                  </div>

                  <Button onClick={() => void handleAnalyze()} disabled={isAnalyzing}>
                    {isAnalyzing ? "AI 분석 중..." : "AI 이상거래 분석 실행"}
                  </Button>

                  {result && (
                    <div
                      className={`rounded-lg border px-4 py-3 text-sm font-semibold ${
                        result.isFraud
                          ? "border-error-200 bg-error-50 text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400"
                          : "border-success-200 bg-success-50 text-success-700 dark:border-success-500/30 dark:bg-success-500/10 dark:text-success-400"
                      }`}
                    >
                      {result.isFraud
                        ? `위험 거래로 판단되었습니다. (위험도 ${(result.prob * 100).toFixed(1)}%)`
                        : `정상 거래로 판단되었습니다. (위험도 ${(result.prob * 100).toFixed(1)}%)`}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </ComponentCard>
      </div>
    </>
  );
}
