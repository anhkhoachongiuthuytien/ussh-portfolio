import React from "react";
import {
  PROJECTS,
  REFLECTION_SECTIONS,
  STUDENT_PROFILE,
} from "@/data/portfolio";
import { assetPath } from "@/lib/assets";

export function PrintableDossier() {
  return (
    <article className="print-only-dossier mx-auto max-w-[180mm] text-[#0f172a]">
      {/* Cover Header */}
      <header className="border-b-2 border-[#0a1f2e] pb-5">
        <div className="flex items-center gap-3">
          <img
            src={assetPath(STUDENT_PROFILE.usshLogoPath)}
            alt="Logo USSH – ĐHQGHN"
            className="h-11 w-11 shrink-0 rounded-full object-contain"
          />
          <div>
            <p className="font-mono text-[9pt] tracking-widest text-[#334155]">
              {STUDENT_PROFILE.university}
            </p>
            <h1 className="font-editorial mt-0.5 text-[22pt] font-semibold leading-tight text-[#0a1f2e]">
              HỒ SƠ PORTFOLIO HỌC TẬP CÁ NHÂN
            </h1>
          </div>
        </div>
        <p className="mt-1 text-[11pt] font-medium text-[#134e6f]">
          Học phần: {STUDENT_PROFILE.courseName}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-lg border border-[#cbd5e1] p-3.5 text-[9.5pt]">
          <div>
            <strong>Họ và tên:</strong> {STUDENT_PROFILE.fullName}
          </div>
          <div>
            <strong>Mã sinh viên:</strong> {STUDENT_PROFILE.studentId}
          </div>
          <div>
            <strong>Ngành học:</strong> {STUDENT_PROFILE.major}
          </div>
          <div>
            <strong>Lớp chuyên ngành:</strong> {STUDENT_PROFILE.className}
          </div>
          <div>
            <strong>Lớp học phần:</strong> {STUDENT_PROFILE.courseClass}
          </div>
          <div>
            <strong>Thư mục lưu trữ:</strong>{" "}
            <a href={STUDENT_PROFILE.driveFolderUrl}>Google Drive Gốc</a>
          </div>
        </div>

        <blockquote className="font-editorial mt-4 border-l-2 border-[#c86446] pl-3 text-[12pt] italic text-[#1e293b]">
          &ldquo;{STUDENT_PROFILE.motto}&rdquo;
        </blockquote>
      </header>

      {/* Part I: Personal Profile */}
      <section className="mt-5">
        <h2 className="font-editorial border-b border-[#cbd5e1] pb-1 text-[15pt] font-semibold text-[#0a1f2e]">
          I. Giới thiệu cá nhân &amp; Mục tiêu Portfolio
        </h2>
        <div className="mt-3 space-y-2.5 text-[9.8pt]">
          <p>
            <strong>Sở thích cá nhân:</strong> {STUDENT_PROFILE.hobbies}
          </p>
          <p>
            <strong>Mục tiêu học tập:</strong> {STUDENT_PROFILE.studyGoals}
          </p>
          <p>
            <strong>Định hướng phát triển:</strong>{" "}
            {STUDENT_PROFILE.personalDirection}
          </p>
          <p>
            <strong>Mục tiêu xây dựng Portfolio:</strong>{" "}
            {STUDENT_PROFILE.portfolioPurpose}
          </p>
        </div>
      </section>

      {/* Part II: 7 Projects */}
      <section className="print-page-break mt-6">
        <h2 className="font-editorial border-b border-[#cbd5e1] pb-1 text-[15pt] font-semibold text-[#0a1f2e]">
          II. Danh mục 7 sản phẩm học phần (kèm liên kết tệp gốc)
        </h2>
        <div className="mt-3 space-y-3.5">
          {PROJECTS.map((project) => (
            <div
              key={project.slug}
              className="print-avoid-break rounded-lg border border-[#cbd5e1] p-3"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[10.8pt] font-semibold text-[#0a1f2e]">
                  {project.code}: {project.title}
                </h3>
                <span className="font-mono text-[8.5pt] text-[#475569]">
                  {project.depthLabel}
                </span>
              </div>
              <p className="mt-0.5 text-[9pt] text-[#134e6f]">
                {project.rubricCriterion} · Công cụ: {project.tools.join(", ")}
              </p>
              <p className="mt-1.5 text-[9.4pt] leading-relaxed text-[#1e293b]">
                {project.summary}
              </p>
              <p className="mt-1.5 font-mono text-[8pt] text-[#334155]">
                Tệp gốc (.docx):{" "}
                <a href={project.driveViewUrl}>{project.driveViewUrl}</a>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Part III: Reflection */}
      <section className="print-page-break mt-6">
        <h2 className="font-editorial border-b border-[#cbd5e1] pb-1 text-[15pt] font-semibold text-[#0a1f2e]">
          III. Tổng kết &amp; Đánh giá quá trình học tập
        </h2>
        <div className="mt-3 space-y-3.5">
          {REFLECTION_SECTIONS.map((sec) => (
            <div key={sec.id} className="print-avoid-break">
              <h3 className="text-[10.5pt] font-semibold text-[#0a1f2e]">
                {sec.title}
              </h3>
              <p className="mt-1 text-[9.6pt] leading-relaxed text-[#1e293b]">
                {sec.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mt-8 border-t border-[#cbd5e1] pt-3 text-[8.5pt] text-[#475569]">
        Xuất trực tiếp từ Web Portfolio Hành trình Đại dương ·{" "}
        {STUDENT_PROFILE.fullName} (MSV {STUDENT_PROFILE.studentId}) ·{" "}
        {STUDENT_PROFILE.universityShort}
      </footer>
    </article>
  );
}
