import { NextFunction, Request, Response } from "express";
export const PASSWORD_MESSAGE = "Use at least 16 characters with upper and lowercase letters, a number and a symbol, or a passphrase of 4 or more words.";
export const isStrong = (password: string): boolean => {
  const mixed = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9\s]/].every((rule) => rule.test(password));
  const words = password.split(/[\s_-]+|(?=[A-Z])/).filter((word) => /^[A-Za-z]{3,}$/.test(word));
  return password.length >= 16 && (mixed || words.length >= 4);
};
export const strongPassword = (req: Request, res: Response, next: NextFunction): void => {
  const password = req.body?.password;
  if (typeof password !== "string" || !isStrong(password)) {
    res.status(400).json({ success: false, message: PASSWORD_MESSAGE });
    return;
  }
  next();
};