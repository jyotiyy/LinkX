import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../config/db.js";
import { generateShortCode } from "../utils/short-code.js";


export const createUrl = async (
  originalUrl: string,
  customCode?: string
) => {


  if (customCode) {
    return await prisma.url.create({
      data: {
        originalUrl,
        shortCode: customCode
      }
    });
  }


  const MAX_ATTEMPTS = 5;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {

    const shortCode = generateShortCode();

    try {
      return await prisma.url.create({
        data: {
          originalUrl,
          shortCode
        }
      });

    } catch (error) {

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {

        if (attempt === MAX_ATTEMPTS) {
          throw new Error(
            "Unable to generate a unique short code"
          );
        }

        continue;
      }

      throw error;
    }
  }

  throw new Error("Unable to generate a unique short code");
};


export const getActiveUrlByShortCode = async (
  shortCode: string
) => {
  const url = await prisma.url.findUnique({
    where: {
      shortCode
    }
  });

  if (!url) {
    return null;
  }

  if (!url.isActive) {
    return null;
  }

  if (url.expiresAt && url.expiresAt <= new Date()) {
    return null;
  }

  return url;
};

export const getUrlByShortCode = async (
  shortCode: string
) => {
  return await prisma.url.findUnique({
    where: {
      shortCode
    }
  });
};


export const incrementClickCount = async (
  shortCode: string
) => {
  return await prisma.url.updateMany({
    where: {
      shortCode,
      isActive: true,
      OR: [
        { expiresAt: null },
        { expiresAt: { gt: new Date() } }
      ]
    },
    data: {
      clickCount: {
        increment: 1
      }
    }
  });
};


// DELETE URL
export const deleteUrl = async (
  shortCode: string
) => {
  return await prisma.url.deleteMany({
    where: {
      shortCode
    }
  });
};


export const getAllUrls = async (
  page: number,
  limit: number,
  search?: string,
  isActive?: boolean,
  sortBy: "createdAt" | "clickCount" = "createdAt",
  order: "asc" | "desc" = "desc"
) => {
  const skip = (page - 1) * limit;

  const where: Prisma.UrlWhereInput = {};


  if (search) {
    where.OR = [
      {
        shortCode: {
          contains: search,
          mode: "insensitive"
        }
      },
      {
        originalUrl: {
          contains: search,
          mode: "insensitive"
        }
      }
    ];
  }

  if (isActive !== undefined) {
    where.isActive = isActive;
  }


  const [urls, total] = await prisma.$transaction([
    prisma.url.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        [sortBy]: order
      }
    }),

    prisma.url.count({
      where
    })
  ]);

  return {
    urls,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};


export const updateUrlStatus = async (
  shortCode: string,
  isActive: boolean
) => {
  return await prisma.url.updateMany({
    where: {
      shortCode
    },
    data: {
      isActive
    }
  });
};


export const updateOriginalUrl = async (
  shortCode: string,
  originalUrl: string
) => {
  return await prisma.url.updateMany({
    where: {
      shortCode
    },
    data: {
      originalUrl
    }
  });
};


export const updateUrlExpiration = async (
  shortCode: string,
  expiresAt: Date | null
) => {
  return await prisma.url.updateMany({
    where: {
      shortCode
    },
    data: {
      expiresAt
    }
  });
};
