import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { HomeClient } from "@/components/home/HomeClient";
import { STUDENT_PROFILE } from "@/data/portfolio";

export const metadata: Metadata = {
  title: `${STUDENT_PROFILE.fullName} — Mặt Biển Đầy Nắng (0m)`,
};

export default function HomePage() {
  const avatarDiskPath = path.join(
    process.cwd(),
    "public",
    "images",
    "avatar-nguyen-anh-hong.png"
  );
  const hasAvatar = fs.existsSync(avatarDiskPath);
  return <HomeClient hasAvatar={hasAvatar} />;
}
