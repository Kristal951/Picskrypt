import { NextRequest, NextResponse } from "next/server";
import { formatCategoryLabel } from "@/lib/categories";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const page = Number(searchParams.get("page") ?? 1);
    const limit = Number(searchParams.get("limit") ?? 10);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 50
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid pagination parameters.",
        },
        { status: 400 },
      );
    }

    const skip = (page - 1) * limit;

    const categoryGroups = await prisma.photo.groupBy({
      by: ["category"],
      where: {
        category: {
          not: null,
        },
      },
      _count: {
        _all: true,
      },
      orderBy: [
        {
          _count: {
            category: "desc",
          },
        },
        {
          category: "asc",
        },
      ],
    });

    const total = categoryGroups.length;
    const totalPages = Math.ceil(total / limit);

    const categories = categoryGroups
      .slice(skip, skip + limit)
      .map((group) => ({
        label: formatCategoryLabel(group.category!),
        value: group.category,
        photoCount: group._count._all,
      }));

    return NextResponse.json(
      {
        success: true,
        data: categories,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Get explore categories error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch explore categories.",
      },
      { status: 500 },
    );
  }
}
