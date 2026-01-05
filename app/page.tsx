import { supabase } from "./lib/supabaseClient";

type DealType = "매매" | "전세" | "월세";

type ListingRow = {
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
  image_url: string | null;
  created_at: string;
};

function formatKRW(n: number) {
  return n.toLocaleString("ko-KR") + "원";
}

function escLike(s: string) {
  // Supabase(PostgREST) ilike에서 % _ 문자가 섞이면 의도치 않은 매칭이 될 수 있어 방어
  return s.replace(/[%_]/g, (m) => `\\${m}`);
}

export default async function Home({
  searchParams,
}: {
  searchParams?: { deal?: string; gu?: string; q?: string };
}) {
  const deal = (searchParams?.deal ?? "").trim();
  const gu = (searchParams?.gu ?? "").trim();
  const q = (searchParams?.q ?? "").trim();

  let query = supabase
    .from("listings")
    .select(
      "id,public_id,deal_type,city,gu,dong,complex_name,area_exclusive,price_main,rent_monthly,title,created_at,image_url"
    )
    .eq("city", "서울")
    .order("created_at,image_url", { ascending: false });

  if (deal) query = query.eq("deal_type", deal);
  if (gu) query = query.eq("gu", gu);

  if (q) {
    const k = escLike(q);
    // 단지명/제목/동/구 기준 키워드 검색
    query = query.or(
      `complex_name.ilike.%${k}%,title.ilike.%${k}%,dong.ilike.%${k}%,gu.ilike.%${k}%`
    );
  }

  const { data, error } = await query;

  // 필터 옵션용(구 목록)
  const { data: guRows } = await supabase
    .from("listings")
    .select("gu")
    .eq("city", "서울");

  const guOptions = Array.from(
    new Set((guRows ?? []).map((x: any) => String(x.gu)).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, "ko"));

  if (error) {
    return (
      <main className="mx-auto max-w-4xl p-6 font-sans">
        <h1 className="text-2xl font-bold">데이터를 불러오지 못했습니다</h1>
        <pre className="mt-3 rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm">
          {JSON.stringify(error, null, 2)}
        </pre>
      </main>
    );
  }

  const rows = (data ?? []) as ListingRow[];

  return (
    <main className="mx-auto max-w-4xl p-6 font-sans">
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">서울 아파트</h1>
          <p className="mt-1 text-sm text-gray-600">매매 · 전세 · 월세 (DB)</p>
        </div>
        <a className="text-sm text-blue-600 underline" href="/admin">
          관리자
        </a>
      </header>

      {/* 필터 */}
      <form method="GET" className="mt-5 grid gap-2 rounded-2xl border border-gray-200 p-4 md:grid-cols-3">
        <select
          name="deal"
          defaultValue={deal}
          className="rounded-xl border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">거래유형 전체</option>
          <option value="매매">매매</option>
          <option value="전세">전세</option>
          <option value="월세">월세</option>
        </select>

        <select
          name="gu"
          defaultValue={gu}
          className="rounded-xl border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">서울 전체(구)</option>
          {guOptions.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <input
          name="q"
          defaultValue={q}
          placeholder="키워드(단지명/동/구/제목)"
          className="rounded-xl border border-gray-300 px-3 py-2 text-sm"
        />

        <div className="md:col-span-3 flex flex-wrap gap-2">
          <button className="rounded-xl bg-black px-4 py-2 text-sm font-bold text-white">
            필터 적용
          </button>
          <a className="rounded-xl border border-gray-300 px-4 py-2 text-sm" href="/">
            초기화
          </a>
          <span className="ml-auto text-xs text-gray-500 self-center">
            결과 {rows.length}건
          </span>
        </div>
      </form>

      {/* 목록 */}
      <section className="mt-5 grid gap-3">
        {rows.map((x) => (
          <a
            key={x.id}
            href={`/listing/${x.public_id ?? x.id}`}
            className="block rounded-2xl border border-gray-200 p-4 hover:bg-gray-50"
          >
            <div className="flex flex-col justify-between gap-3 md:flex-row">
              <div className="flex gap-3">
                {x.image_url ? (
                  <img
                    src={x.image_url}
                    alt={x.complex_name}
                    className="h-28 w-40 rounded-xl object-cover"
                  />
                ) : (
                  <div className="h-28 w-40 rounded-xl bg-gray-100 flex items-center justify-center text-xs text-gray-400">
                    NO IMAGE
                  </div>
                )}


              <div>
                <div className="text-base font-bold">
                  [{x.deal_type}] {x.complex_name} · {x.gu} {x.dong}
                </div>
                <div className="mt-1 text-sm text-gray-600">
                  전용 {x.area_exclusive}㎡ · {x.title}
                </div>
              </div>
            </div>

            <div className="min-w-[220px] text-right">
                {x.deal_type === "월세" ? (
                  <>
                    <div className="text-lg font-extrabold">보 {formatKRW(x.price_main)}</div>
                    <div className="mt-1 text-sm text-gray-600">월 {x.rent_monthly ?? 0}만원</div>
                  </>
                ) : (
                  <div className="text-lg font-extrabold">{formatKRW(x.price_main)}</div>
                )}
                <div className="mt-2 text-xs text-gray-500">
                  공개ID: {x.public_id ?? "(없음)"} / UUID: {x.id}
                </div>
              </div>
            </div>
          </a>
        ))}
      </section>

      {rows.length === 0 ? (
        <p className="mt-6 text-sm text-gray-600">조건에 맞는 매물이 없습니다.</p>
      ) : null}
    </main>
  );
}
