"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import CameraCapture from "@/components/CameraCapture";
import EditableTable from "@/components/EditableTable";
import AuthButton from "@/components/AuthButton";

type Step = "capture" | "ocr" | "edit" | "done";

export default function ScanPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [step, setStep] = useState<Step>("capture");
  const [ocrProgress, setOcrProgress] = useState(0);
  const [tableData, setTableData] = useState<string[][] | null>(null);
  const [exporting, setExporting] = useState(false);
  const [sheetUrl, setSheetUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);

  const handleCapture = useCallback(async (imageData: string) => {
    setStep("ocr");
    setError(null);
    try {
      const { recognizeTable } = await import("@/lib/ocr");
      const result = await recognizeTable(imageData, setOcrProgress);
      if (result.length === 0) {
        setError("テーブルを認識できませんでした。撮り直してください。");
        setStep("capture");
        return;
      }
      setTableData(result);
      setStep("edit");
    } catch {
      setError("OCR 処理に失敗しました。もう一度お試しください。");
      setStep("capture");
    }
  }, []);

  const handleExport = useCallback(
    async (headers: string[], data: number[][]) => {
      setExporting(true);
      setError(null);
      try {
        const res = await fetch("/api/sheets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ headers, data }),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || "エクスポートに失敗しました");
        }
        setSheetUrl(json.url);
        setStep("done");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "エクスポートに失敗しました"
        );
      } finally {
        setExporting(false);
      }
    },
    []
  );

  const handleReset = () => {
    setStep("capture");
    setTableData(null);
    setSheetUrl(null);
    setError(null);
    setOcrProgress(0);
  };

  if (status === "loading") {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-gray-400">読み込み中...</p>
      </div>
    );
  }

  const stepLabels = ["撮影", "認識", "確認・修正", "完了"];
  const stepIndex = { capture: 0, ocr: 1, edit: 2, done: 3 }[step];

  return (
    <div className="flex flex-col flex-1 w-full max-w-lg mx-auto px-4 py-6 gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold">OCR スプレッドシート出力</h1>
        <AuthButton />
      </div>

      {/* Step indicator */}
      <div className="flex gap-1">
        {stepLabels.map((label, i) => (
          <div key={label} className="flex-1 flex flex-col items-center gap-1">
            <div
              className={`h-1 w-full rounded ${
                i <= stepIndex ? "bg-blue-600" : "bg-gray-200"
              }`}
            />
            <span
              className={`text-xs ${
                i === stepIndex
                  ? "text-blue-600 font-semibold"
                  : "text-gray-400"
              }`}
            >
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Step content */}
      {step === "capture" && <CameraCapture onCapture={handleCapture} />}

      {step === "ocr" && (
        <div className="flex flex-col items-center gap-4 py-12">
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all"
              style={{ width: `${ocrProgress}%` }}
            />
          </div>
          <p className="text-gray-500 text-sm">
            画像を認識中... {ocrProgress}%
          </p>
        </div>
      )}

      {step === "edit" && tableData && (
        <EditableTable
          initialData={tableData}
          onExport={handleExport}
          exporting={exporting}
        />
      )}

      {step === "done" && sheetUrl && (
        <div className="flex flex-col items-center gap-6 py-8">
          <div className="text-green-600">
            <svg
              className="w-16 h-16"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <p className="text-lg font-semibold">スプレッドシートを作成しました</p>
          <a
            href={sheetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            スプレッドシートを開く
          </a>
          <button
            onClick={handleReset}
            className="px-6 py-3 bg-gray-200 rounded-lg font-medium hover:bg-gray-300 transition"
          >
            もう一度撮影する
          </button>
        </div>
      )}
    </div>
  );
}
