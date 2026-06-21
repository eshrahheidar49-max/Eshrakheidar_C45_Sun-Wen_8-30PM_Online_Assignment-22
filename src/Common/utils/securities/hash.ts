// ✅ غيري الاسم لـ hashPassword و comparePassword

import { hashSync, compareSync } from "bcrypt";
import { number } from "zod";
import { SALT_ROUNDS } from "../../../config/config.service";
export function Hash({
  plain_text,
  saltRounds = SALT_ROUNDS
}: {
  plain_text: string,
  saltRounds?: number

}): string {

  return hashSync(plain_text.toString(), Number(saltRounds));
};

export function compare({
  plain_text,
  cipher_text
}: {
  plain_text: string,
  cipher_text: string

}): boolean {
  if (!plain_text || !cipher_text) {
    throw new Error("data and hash arguments required");
  }
  return compareSync(plain_text, cipher_text);
}