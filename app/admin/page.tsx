import { supabaseServer } from "../lib/supabaseServer";
import AdminClient from "./ui";

export default async function AdminPage() {
  const supabase = supabaseServer();

  const { data, error } = await supabase
    .from("listings")
    .select("id, public_id, deal_type, city, gu, dong, complex_name, area_exclusive, price_main, rent_monthly, title, description, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main className="mx-auto max-w-5xl p-6 font-sans">
        <h1 className="text-2xl font-bold">관리자 페이지 로딩 실패</h1>
        <pre className="mt-3 rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm">
          {JSON.stringify(error, null, 2)}
        </pre>
      </main>
    );
  }

  return <AdminClient rows={data ?? []} />;
}
