import { prisma } from "../config/db.js";

// ==========================================
// OVERALL ANALYTICS
// ==========================================

export const getOverviewStats = async () => {
  const [
    totalUrls,
    activeUrls,
    inactiveUrls,
    clickStats
  ] = await Promise.all([
    prisma.url.count(),

    prisma.url.count({
      where: {
        isActive: true
      }
    }),

    prisma.url.count({
      where: {
        isActive: false
      }
    }),

    prisma.url.aggregate({
      _sum: {
        clickCount: true
      }
    })
  ]);

  return {
    totalUrls,
    activeUrls,
    inactiveUrls,
    totalClicks: clickStats._sum.clickCount ?? 0
  };
};

// ==========================================
// TOP CLICKED URLS
// ==========================================

export const getTopUrls = async (limit: number) => {
  return await prisma.url.findMany({
    orderBy: {
      clickCount: "desc"
    },
    take: limit,
    select: {
      shortCode: true,
      originalUrl: true,
      clickCount: true,
      isActive: true,
      createdAt: true
    }
  });
};

// ==========================================
// RECENTLY CREATED URLS
// ==========================================

export const getRecentUrls = async (limit: number) => {
  return await prisma.url.findMany({
    orderBy: {
      createdAt: "desc"
    },
    take: limit,
    select: {
      shortCode: true,
      originalUrl: true,
      clickCount: true,
      createdAt: true
    }
  });
};

// ==========================================
// INDIVIDUAL URL ANALYTICS
// ==========================================

export const getUrlStats = async (shortCode: string) => {
  return await prisma.url.findUnique({
    where: {
      shortCode
    },
    select: {
      shortCode: true,
      originalUrl: true,
      clickCount: true,
      isActive: true,
      expiresAt: true,
      createdAt: true,
      updatedAt: true
    }
  });
};