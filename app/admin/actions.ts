"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "../lib/supabaseServer";

type DealType = "매매" | "전세" | "월세";

function requireAdmin(formData: FormData) {
  const token = String(formData.get("adminToken") ?? "");
  const expected = process.env.ADMIN_TOKEN?.trim();

  if (!expected) throw new Error("Missing ADMIN_TOKEN in .env.local");
  if (token !== expected) throw new Error("관리자 토큰이 올바르지 않습니다.");
}

export async function createListing(formData: FormData) {
  requireAdmin(formData);

  const deal_type = String(formData.get("deal_type") ?? "") as DealType;
  const city = String(formData.get("city") ?? "서울");
  const gu = String(formData.get("gu") ?? "");
  const dong = String(formData.get("dong") ?? "");
  const complex_name = String(formData.get("complex_name") ?? "");
  const area_exclusive = Number(formData.get("area_exclusive") ?? 0);
  const price_main = Number(formData.get("price_main") ?? 0);
  const rent_monthly_raw = String(formData.get("rent_monthly") ?? "");
  const rent_monthly = rent_monthly_raw ? Number(rent_monthly_raw) : null;
  const title = String(formData.get("title") ?? "");
  const description = String(formData.get("description") ?? "") || null;

  if (!deal_type || !gu || !dong || !complex_name || !title) {
    throw new Error("필수값(거래유형/구/동/단지명/제목)을 확인해 주세요.");
  }

  const supabase = supabaseServer();
  const { error } = await supabase.from("listings").insert({
    deal_type,
    city,
    gu,
    dong,
    complex_name,
    area_exclusive,
    price_main,
    rent_monthly,
    title,
    description,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/");
  revalidatePath("/admin");
}

export async function updateListing(formData: FormData) {
  requireAdmin(formData);

  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("id가 없습니다.");

  const rent_monthly_raw = String(formData.get("rent_monthly") ?? "");
  const patch = {
    deal_type: String(formData.get("deal_type") ?? "") as DealType,
    city: String(formData.get("city") ?? "서울"),
    gu: String(formData.get("gu") ?? ""),
    dong: String(formData.get("dong") ?? ""),
    complex_name: String(formData.get("complex_name") ?? ""),
    area_exclusive: Number(formData.get("area_exclusive") ?? 0),
    price_main: Number(formData.get("price_main") ?? 0),
    rent_monthly: rent_monthly_raw ? Number(rent_monthly_raw) : null,
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? "") || null,
  };

  const supabase = supabaseServer();
  const { error } = await supabase.from("listings").update(patch).eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/");
  revalidatePath("/admin");
}

export async function deleteListing(formData: FormData) {
  requireAdmin(formData);

  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("id가 없습니다.");

  const supabase = supabaseServer();
  const { error } = await supabase.from("listings").delete().eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/");
  revalidatePath("/admin");
}

export async function uploadListingImage(formData: FormData) {
  requireAdmin(formData);

  const id = String(formData.get("id") ?? "");
  const file = formData.get("image") as File | null;

  if (!id || !file) {
    throw new Error("id 또는 이미지 파일이 없습니다.");
  }

  const supabase = supabaseServer();

  const ext = file.name.split(".").pop() || "jpg";
  const path = `listing-${id}.${ext}`;

  const { error: uploadErr } = await supabase.storage
    .from("listing-images")
    .upload(path, file, { upsert: true });

  if (uploadErr) throw new Error(uploadErr.message);

  const { data } = supabase.storage.from("listing-images").getPublicUrl(path);

  const { error: updateErr } = await supabase
    .from("listings")
    .update({ image_url: data.publicUrl })
    .eq("id", id);

  if (updateErr) throw new Error(updateErr.message);

  revalidatePath("/");
  revalidatePath("/admin");
}
