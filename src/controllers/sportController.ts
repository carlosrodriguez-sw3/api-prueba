import type { Request, Response } from "express";
import mongoose from "mongoose";
import { z } from "zod";

import Sport from "../models/Sports.js";
import {
  createSportSchema,
  createSportsBulkSchema,
  sportsPaginationSchema,
  updateSportSchema,
} from "../validators/sportSchemas.js";
import {
  formatZodError,
  getErrorMessage,
  sendWriteError,
} from "../utils/httpErrors.js";

type SportCreateInput = z.infer<typeof createSportSchema>;
type SportUpdateInput = z.infer<typeof updateSportSchema>;
type SportCreatePayload = {
  name: string;
  players: number;
  active?: boolean;
};
type SportUpdatePayload = Partial<SportCreatePayload>;

const toCreatePayload = (payload: SportCreateInput): SportCreatePayload => {
  const sport = {
    name: payload.name,
    players: payload.players,
    ...(payload.active !== undefined ? { active: payload.active } : {}),
  } satisfies SportCreatePayload;

  return sport;
};

const toUpdatePayload = (payload: SportUpdateInput): SportUpdatePayload => {
  return {
    ...(payload.name !== undefined ? { name: payload.name } : {}),
    ...(payload.players !== undefined ? { players: payload.players } : {}),
    ...(payload.active !== undefined ? { active: payload.active } : {}),
  } satisfies SportUpdatePayload;
};

const getValidSportId = (req: Request, res: Response): string | undefined => {
  const { id } = req.params;

  if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({
      message: "Invalid sport id",
    });
    return undefined;
  }

  return id;
};

//get all
export const getSports = async (req: Request, res: Response) => {
  try {
    const paginationResult = sportsPaginationSchema.safeParse(req.query);

    if (!paginationResult.success) {
      return res.status(400).json({
        message: "Invalid query parameters",
        errors: formatZodError(paginationResult.error),
      });
    }

    const { page, limit } = paginationResult.data;

    if (page !== undefined || limit !== undefined) {
      const currentPage = page ?? 1;
      const perPage = limit ?? 10;
      const skip = (currentPage - 1) * perPage;

      const [sports, total] = await Promise.all([
        Sport.find().skip(skip).limit(perPage).lean(),
        Sport.countDocuments(),
      ]);

      return res.json({
        data: sports,
        pagination: {
          page: currentPage,
          limit: perPage,
          total,
          totalPages: Math.ceil(total / perPage),
        },
      });
    }

    const sports = await Sport.find().lean();
    res.json(sports);
  } catch (error: unknown) {
    console.error(error);

    res.status(500).json({
      message: "Error getting sports",
      error: getErrorMessage(error),
    });
  }
};

//get by Id
export const getSportById = async (req: Request, res: Response) => {
  try {
    const id = getValidSportId(req, res);

    if (!id) {
      return;
    }

    const sport = await Sport.findById(id).lean();

    if (!sport) {
      return res.status(404).json({
        message: "Sport not found",
      });
    }

    res.json(sport);
  } catch (error: unknown) {
    res.status(500).json({
      message: "Error getting sport",
      error: getErrorMessage(error),
    });
  }
};

//create sport
export const createSport = async (req: Request, res: Response) => {
  try {
    const validationResult = createSportSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        message: "Invalid sport payload",
        errors: formatZodError(validationResult.error),
      });
    }

    const sport = await Sport.create(toCreatePayload(validationResult.data));
    res.status(201).json(sport);
  } catch (error: unknown) {
    console.error("createSport error:", error);

    return sendWriteError(res, error, "Error creating sport");
  }
};

//create many sports

export const createSportsBulk = async (req: Request, res: Response) => {
  try {
    const validationResult = createSportsBulkSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        message: "Invalid sports payload",
        errors: formatZodError(validationResult.error),
      });
    }

    const sports = await Sport.insertMany(
      validationResult.data.map(toCreatePayload),
      {
        ordered: false,
      },
    );

    return res.status(201).json(sports);
  } catch (error: unknown) {
    console.error("createSportsBulk error:", error);

    return sendWriteError(res, error, "Error creating sports");
  }
};

//update sports
export const updateSport = async (req: Request, res: Response) => {
  try {
    const id = getValidSportId(req, res);

    if (!id) {
      return;
    }

    const validationResult = updateSportSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid sport payload",
        errors: formatZodError(validationResult.error),
      });
    }

    const updatePayload = toUpdatePayload(validationResult.data);

    const sport = await Sport.findByIdAndUpdate(id, updatePayload, {
      new: true,
      runValidators: true,
    }).lean();

    if (!sport) {
      return res.status(404).json({
        success: false,
        message: "Sport not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Sport updated successfully",
      data: sport,
    });
  } catch (error: unknown) {
    console.error("updateSport error:", error);

    return sendWriteError(res, error, "Error updating sport");
  }
};

//delete
export const deleteSport = async (req: Request, res: Response) => {
  try {
    const id = getValidSportId(req, res);

    if (!id) {
      return;
    }

    const sport = await Sport.findByIdAndDelete(id);

    if (!sport) {
      return res.status(404).json({
        message: "Sport not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Sport deleted successfully",
      data: sport,
    });
  } catch (error: unknown) {
    res.status(500).json({
      message: "Error deleting Sport",
      error: getErrorMessage(error),
    });
  }
};
