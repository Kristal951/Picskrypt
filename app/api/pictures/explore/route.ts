import { NextRequest, NextResponse } from "next/server";
import { PhotoCategory } from "@prisma/client";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;

    const category = searchParams.get("category");
    const page = Number(searchParams.get("page") ?? 1);
    const limit = Number(searchParams.get("limit") ?? 12);

    if (
      !Number.isSafeInteger(page) ||
      !Number.isSafeInteger(limit) ||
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

    if (
      category &&
      !Object.values(PhotoCategory).includes(category as PhotoCategory)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid category.",
        },
        { status: 400 },
      );
    }

    const where = category ? { category: category as PhotoCategory } : {};

    const [photos, total] = await Promise.all([
      prisma.photo.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: {
          id: true,
          title: true,
          imageUrl: true,
          width: true,
          height: true,
          blurDataURL: true,
          category: true,
          likeCount: true,
          createdAt: true,
          user: {
            select: {
              id: true,
            },
          },
        },
      }),
      prisma.photo.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: photos,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Explore photos error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch photos.",
      },
      { status: 500 },
    );
  }
}
