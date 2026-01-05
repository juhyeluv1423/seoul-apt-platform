import { supabase } from "../../lib/supabaseClient";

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
  description: string | null;
  image_url: string | null;
};

function formatKRW(n: number) {
  return n.toLocaleString("ko-KR") + "원";
}

function isUuid(v: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    v
  );
}

// ✅ Next 버전에 따라 params가 Promise처럼 들어오는 경우까지 안전 처리
async function readParamId(params: unknown): Promise<string> {
  const p: any = params as any;
  if (!p) return "";
  if (typeof p.then === "function") {
    const awaited = await p;
    return String(awaited?.id ?? "").trim();
  }
  return String(p?.id ?? "").trim();
}

export default async function Page({ params }: { params: unknown }) {
  const raw = await readParamId(params);

  if (!raw) {
    return (
      <main className="mx-auto max-w-3xl p-6 font-sans">
        <h1 className="text-2xl font-bold">잘못된 매물 주소입니다</h1>
        <p className="mt-2 text-sm text-gray-600">params.id가 비어 있습니다.</p>
        <a className="mt-4 inline-block text-blue-600 underline" href="/">
          ← 목록으로
        </a>
      </main>
    );
  }

  const query = supabase
    .from("listings")
    .select(
      "id,public_id,deal_type,city,gu,dong,complex_name,area_exclusive,price_main,rent_monthly,title,description,image_url"
    );

  const { data, error } = isUuid(raw)
    ? await query.eq("id", raw).maybeSingle()
    : await query.eq("public_id", raw).maybeSingle();

  if (error) {
    return (
      <main className="mx-auto max-w-3xl p-6 font-sans">
        <h1 className="text-2xl font-bold">상세 데이터를 불러오지 못했습니다</h1>
        <pre className="mt-3 rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm">
          {JSON.stringify(error, null, 2)}
        </pre>
        <a className="mt-4 inline-block text-blue-600 underline" href="/">
          ← 목록으로
        </a>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="mx-auto max-w-3xl p-6 font-sans">
        <h1 className="text-2xl font-bold">매물을 찾을 수 없습니다</h1>
        <p className="mt-2 text-sm text-gray-600">
          요청하신 ID: <span className="font-mono">{raw}</span>
        </p>
        <a className="mt-4 inline-block text-blue-600 underline" href="/">
          ← 목록으로
        </a>
      </main>
    );
  }

  const item = data as ListingRow;

  return (
    <main className="mx-auto max-w-3xl p-6 font-sans">
      <a className="text-blue-600 underline" href="/">
        ← 목록으로
      </a>

      <h1 className="mt-3 text-3xl font-bold">
        [{item.deal_type}] {item.complex_name}
      </h1>

      <p className="mt-1 text-sm text-gray-600">
        {item.city} · {item.gu} {item.dong} · 전용 {item.area_exclusive}㎡ · 공개ID:{" "}
        <span className="font-mono">{item.public_id ?? "(없음)"}</span>
      </p>


      {item.image_url ? (
        <img
          src={item.image_url}
          alt={item.complex_name}
          className="mt-4 w-full rounded-2xl object-cover"
        />
      ) : null}

      <div className="mt-4 rounded-2xl border border-gray-200 p-4">
        <div className="text-xl font-extrabold">
          {item.deal_type === "월세"
            ? `보증금 ${formatKRW(item.price_main)} / 월 ${item.rent_monthly ?? 0}만원`
            : formatKRW(item.price_main)}
        </div>
        <div className="mt-2 text-gray-800">{item.title}</div>
        {item.description ? (
          <div className="mt-2 text-sm text-gray-600">{item.description}</div>
        ) : null}
      </div>
    </main>
  );
}
