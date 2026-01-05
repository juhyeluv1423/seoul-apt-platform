"use client";

import { useMemo, useState } from "react";
import { createListing, updateListing, deleteListing } from "./actions";
import { uploadListingImage } from "./actions";

type DealType = "매매" | "전세" | "월세";

type Row = {
  id: string;
  public_id: string | null;
  deal_type: DealType;
  city: string;
  gu: string;
  dong: string;
  complex_name: string;
  area_exclusive: number;
  price_main: number;
  rent_monthly: number | null;
  title: string;
  description: string | null;
  created_at: string;
};

export default function AdminClient({ rows }: { rows: Row[] }) {
  const [adminToken, setAdminToken] = useState("");
  const [q, setQ] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) =>
      [r.public_id, r.gu, r.dong, r.complex_name, r.title].join(" ").toLowerCase().includes(s)
    );
  }, [rows, q]);

  const editing = useMemo(
    () => filtered.find((x) => x.id === editingId) ?? null,
    [filtered, editingId]
  );

  return (
    <main className="mx-auto max-w-5xl p-6 font-sans">
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">관리자</h1>
          <p className="mt-1 text-sm text-gray-600">매물 추가 · 수정 · 삭제</p>
        </div>

        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <input
            className="rounded-xl border border-gray-300 px-3 py-2 text-sm"
            type="password"
            placeholder="ADMIN_TOKEN 입력"
            value={adminToken}
            onChange={(e) => setAdminToken(e.target.value)}
          />
          <input
            className="rounded-xl border border-gray-300 px-3 py-2 text-sm"
            placeholder="검색(구/동/단지/제목)"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <a className="text-sm text-blue-600 underline" href="/">
            ← 사용자 화면
          </a>
        </div>
      </header>

      <section className="mt-6 grid gap-4 md:grid-cols-2">
        {/* 생성 폼 */}
        <div className="rounded-2xl border border-gray-200 p-4">
          <h2 className="text-lg font-bold">새 매물 등록</h2>

          <form action={createListing} className="mt-3 grid gap-2">
            <input type="hidden" name="adminToken" value={adminToken} />
            <select name="deal_type" className="rounded-xl border border-gray-300 px-3 py-2 text-sm" defaultValue="매매">
              <option value="매매">매매</option>
              <option value="전세">전세</option>
              <option value="월세">월세</option>
            </select>

            <input name="city" defaultValue="서울" className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />
            <input name="gu" placeholder="구 (예: 강남구)" className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />
            <input name="dong" placeholder="동 (예: 대치동)" className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />
            <input name="complex_name" placeholder="단지명 (예: 대치래미안)" className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />

            <input name="area_exclusive" type="number" step="1" placeholder="전용면적(㎡) (예: 84)"
              className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />

            <input name="price_main" type="number" step="1" placeholder="가격/보증금(원)"
              className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />

            <input name="rent_monthly" type="number" step="1" placeholder="월세(만원) — 월세일 때만"
              className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />

            <input name="title" placeholder="한 줄 설명(목록에 보임)"
              className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />

            <textarea name="description" placeholder="상세 설명(선택)"
              className="min-h-[90px] rounded-xl border border-gray-300 px-3 py-2 text-sm" />

            <button className="mt-2 rounded-xl bg-black px-4 py-2 text-sm font-bold text-white">
              등록
            </button>
          </form>

          <p className="mt-2 text-xs text-gray-500">
            * 등록이 안 되면 ADMIN_TOKEN이 맞는지 먼저 확인해 주세요.
          </p>
        </div>

        {/* 수정/삭제 */}
        <div className="rounded-2xl border border-gray-200 p-4">
          <h2 className="text-lg font-bold">수정 / 삭제</h2>

          <div className="mt-3 grid gap-2">
            <select
              className="rounded-xl border border-gray-300 px-3 py-2 text-sm"
              value={editingId ?? ""}
              onChange={(e) => setEditingId(e.target.value || null)}
            >
              <option value="">수정할 매물 선택</option>
              {filtered.map((r) => (
                <option key={r.id} value={r.id}>
                  [{r.deal_type}] {r.complex_name} ({r.public_id ?? "no-public"}) / {r.gu} {r.dong}
                </option>
              ))}
            </select>

            {editing ? (
              <>
                <form action={updateListing} className="mt-2 grid gap-2">
                  <input type="hidden" name="adminToken" value={adminToken} />
                  <input type="hidden" name="id" value={editing.id} />

                  <select name="deal_type" className="rounded-xl border border-gray-300 px-3 py-2 text-sm" defaultValue={editing.deal_type}>
                    <option value="매매">매매</option>
                    <option value="전세">전세</option>
                    <option value="월세">월세</option>
                  </select>

                  <input name="city" defaultValue={editing.city} className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />
                  <input name="gu" defaultValue={editing.gu} className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />
                  <input name="dong" defaultValue={editing.dong} className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />
                  <input name="complex_name" defaultValue={editing.complex_name} className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />

                  <input name="area_exclusive" type="number" defaultValue={editing.area_exclusive}
                    className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />

                  <input name="price_main" type="number" defaultValue={editing.price_main}
                    className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />

                  <input name="rent_monthly" type="number" defaultValue={editing.rent_monthly ?? ""}
                    className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />

                  <input name="title" defaultValue={editing.title} className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />
                  <textarea name="description" defaultValue={editing.description ?? ""}
                    className="min-h-[90px] rounded-xl border border-gray-300 px-3 py-2 text-sm" />

                  <button className="mt-2 rounded-xl bg-black px-4 py-2 text-sm font-bold text-white">
                    수정 저장
                  </button>
                </form>

                <form action={deleteListing} className="mt-3">
                  <input type="hidden" name="adminToken" value={adminToken} />
                  <input type="hidden" name="id" value={editing.id} />
                  <button className="rounded-xl border border-red-300 px-4 py-2 text-sm font-bold text-red-700">
                    삭제
                  </button>
                
                <form action={uploadListingImage} className="mt-3 grid gap-2">
                  <input type="hidden" name="adminToken" value={adminToken} />
                  <input type="hidden" name="id" value={editing.id} />
                  <input
                    type="file"
                    name="image"
                    accept="image/*"
                    className="text-sm"
                  />
                  <button className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-bold">
                    사진 업로드
                  </button>
                </form>

</form>
              </>
            ) : (
              <p className="mt-2 text-sm text-gray-600">위에서 매물을 선택하시면 수정 폼이 뜹니다.</p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
