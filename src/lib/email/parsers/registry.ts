import type { RawEmail } from "../types";
import { kvcoreParser } from "./kvcore";
import { onehomeParser } from "./onehome";
import { redfinParser } from "./redfin";
import type { EmailParser } from "./types";

const PARSERS: EmailParser[] = [redfinParser, kvcoreParser, onehomeParser];

export const findParser = (email: RawEmail): EmailParser | undefined =>
  PARSERS.find((parser) => parser.matches(email));
