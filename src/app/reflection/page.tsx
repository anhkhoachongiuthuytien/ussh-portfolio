import type { Metadata } from "next";
import { ReflectionClient } from "@/components/reflection/ReflectionClient";

export const metadata: Metadata = {
  title: "Hành trình Trồi lên Mặt biển (-3800m → 0m)",
  description:
    "Tổng kết hành trình trưởng thành kết hợp tư duy Nhân học cùng Công nghệ số và AI có trách nhiệm của Nguyễn Ánh Hồng.",
};

export default function ReflectionPage() {
  return <ReflectionClient />;
}
