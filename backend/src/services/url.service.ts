import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../config/db.js";
import { generateShortCode } from "../utils/short-code.js";
// CREATE URL

// CREATE URL WITH AUTOMATIC OR CUSTOM SHORT CODE

export const createUrl = async (
  originalUrl: string,
  customCode?: string
) => {

  // CASE 1: USER PROVIDED A CUSTOM CODE

  if (customCode) {
    return await prisma.url.create({
      data: {
        originalUrl,
        shortCode: customCode
      }
    });
  }

  // CASE 2: AUTOMATIC SHORT CODE GENERATION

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


// GET URL BY SHORT CODE

export const getActiveUrlByShortCode = async (
  shortCode: string
) => {
  const url = await prisma.url.findUnique({
    where: {
      shortCode
    }
  });

  // URL does not exist
  if (!url) {
    return null;
  }

  // URL has been disabled
  if (!url.isActive) {
    return null;
  }

  // URL has expired
  if (url.expiresAt && url.expiresAt <= new Date()) {
    return null;
  }

  return url;
};
// GET URL BY SHORT CODE (API DETAILS)

export const getUrlByShortCode = async (
  shortCode: string
) => {
  return await prisma.url.findUnique({
    where: {
      shortCode
    }
  });
};

// INCREMENT CLICK COUNT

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
// GET ALL URLS

// GET ALL URLS WITH SEARCH, FILTERING, SORTING AND PAGINATION

export const getAllUrls = async (
  page: number,
  limit: number,
  search?: string,
  isActive?: boolean,
  sortBy: "createdAt" | "clickCount" = "createdAt",
  order: "asc" | "desc" = "desc"
) => {
  const skip = (page - 1) * limit;

  // Build database filters
  const where: Prisma.UrlWhereInput = {};

  // Search short code or original URL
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

  // Filter by active status
  if (isActive !== undefined) {
    where.isActive = isActive;
  }

  // Fetch records and total count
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
// UPDATE URL ACTIVE STATUS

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
// UPDATE ORIGINAL URL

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
// UPDATE URL EXPIRATION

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