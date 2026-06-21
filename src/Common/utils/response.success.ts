import { Response, response } from "express";

export const responseSuccess = (
  {
    res,
    status = 200,
    message = "Done",
    data = undefined,
  }: {
    res:Response,
    status?: number,
    message?: string,
    data?: any|undefined
  }) => {
  return res.status(status).json({ message, data });
};
