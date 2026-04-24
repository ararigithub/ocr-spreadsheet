"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import AuthButton from "@/components/AuthButton";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) {
      router.push("/scan");
    }
  }, [session, router]);

  return (
    <div className="flex flex-col flex-1 items-center justify-center px-4">
      <main className="flex flex-col items-center gap-8 text-center">
        <h1 className="text-3xl font-bold">OCR スプレッドシート出力</h1>
        <p className="text-gray-600 max-w-md">
          手書きの数値表をスマホで撮影し、Google
          スプレッドシートに出力します。
        </p>

        <div className="flex flex-col items-center gap-4">
          <div className="text-sm text-gray-500 space-y-1">
            <p>1. カメラで数値表を撮影</p>
            <p>2. 認識結果を確認・修正</p>
            <p>3. スプレッドシートに出力</p>
          </div>
          {status !== "loading" && <AuthButton />}
        </div>
      </main>
    </div>
  );
}
