export const errorMessage = (err: unknown, fallback = "Đã có lỗi xảy ra") =>
  err instanceof Error && err.message ? err.message : fallback;
