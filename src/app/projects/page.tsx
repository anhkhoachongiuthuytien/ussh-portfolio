import type { Metadata } from "next";
import { ProjectsAtlasClient } from "@/components/projects/ProjectsAtlasClient";

export const metadata: Metadata = {
  title: "Hải đồ 7 Dự án (-150m)",
  description:
    "Khoang quan sát và hải đồ 7 bài tập học phần Nhập môn Công nghệ số và Ứng dụng AI của Nguyễn Ánh Hồng (USSH – ĐHQGHN).",
};

export default function ProjectsPage() {
  return <ProjectsAtlasClient />;
}
