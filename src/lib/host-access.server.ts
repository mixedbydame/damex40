import { createHash, timingSafeEqual } from "node:crypto";
export function hostPasscodeMatches(input: string,expected: string | undefined): boolean {
  if(!expected || input.length>200) return false;
  return timingSafeEqual(createHash("sha256").update(input).digest(),createHash("sha256").update(expected).digest());
}
export function requireHost(passcode: string) {
  if(!hostPasscodeMatches(passcode,process.env['HOST_PASSCODE'])) throw new Error("Host passcode did not match");
}
