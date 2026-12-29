import { NextResponse } from "next/server";
import { getValidCategories } from "@/lib/categories";

export async function GET() {
  const categories = getValidCategories();

  return NextResponse.json(
    {
      success: true,
      data: categories,
    },
    { status: 200 },
  );
}
