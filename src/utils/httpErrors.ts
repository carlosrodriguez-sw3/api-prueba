import type { Response } from "express";
import mongoose from "mongoose";
import type { ZodError } from "zod";

type MongoErrorLike = {
  code?: unknown;
  writeErrors?: Array<{ code?: unknown }>;
  result?: {
    result?: {
      writeErrors?: Array<{ code?: unknown }>;
    };
  };
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const formatZodError = (error: ZodError) =>
  error.issues.map((issue) => ({
    path: issue.path.length > 0 ? issue.path.join(".") : "body",
    message: issue.message,
  }));

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message.substring(0, 100);
  }

  return "Unknown error";
};

export const isDuplicateKeyError = (error: unknown): boolean => {
  if (!isObject(error)) {
    return false;
  }

  const mongoError = error as MongoErrorLike;

  if (mongoError.code === 11000) {
    return true;
  }

  if (
    Array.isArray(mongoError.writeErrors) &&
    mongoError.writeErrors.some((writeError) => writeError.code === 11000)
  ) {
    return true;
  }

  const nestedWriteErrors = mongoError.result?.result?.writeErrors;

  return (
    Array.isArray(nestedWriteErrors) &&
    nestedWriteErrors.some((writeError) => writeError.code === 11000)
  );
};

export const sendWriteError = (
  res: Response,
  error: unknown,
  fallbackMessage: string,
) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      message: "Validation error",
      error: getErrorMessage(error),
    });
  }

  if (isDuplicateKeyError(error)) {
    return res.status(409).json({
      message: "Sport already exists",
    });
  }

  return res.status(500).json({
    message: fallbackMessage,
    error: getErrorMessage(error),
  });
};
