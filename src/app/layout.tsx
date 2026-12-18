import type { Metadata } from "next";
import {
  Be_Vietnam_Pro,
  Cormorant_Garamond,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { OceanProvider } from "@/context/OceanContext";
import { OceanCanvas } from "@/components/ocean/OceanCanvas";
import { SmoothScrollProvider } from "@/components/ocean/SmoothScrollProvider";
import { OceanNavigation } from "@/components/ocean/OceanNavigation";
import { OceanTransitionOverlay } from "@/components/ocean/OceanTransitionOverlay";
import { OceanStage } from "@/components/ocean/OceanStage";
import { OceanFooter } from "@/components/ocean/OceanFooter";
import { PrintableDossier } from "@/components/print/PrintableDossier";
import { STUDENT_PROFILE } from "@/data/portfolio";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${STUDENT_PROFILE.fullName} — Portfolio Hành trình Đại dương | USSH – ĐHQGHN`,
    template: `%s | ${STUDENT_PROFILE.fullName} · Portfolio`,
  },
  description: `Portfolio học phần ${STUDENT_PROFILE.courseName} của ${STUDENT_PROFILE.fullName} (MSV ${STUDENT_PROFILE.studentId}, ngành ${STUDENT_PROFILE.major}, ${STUDENT_PROFILE.university}).`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      data-biome="surface"
      className={`${cormorant.variable} ${beVietnam.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased selection:bg-ocean-accent/25 selection:text-ocean-ink">
        <OceanProvider>
          <OceanCanvas />
          <OceanTransitionOverlay />
          <SmoothScrollProvider>
            <div className="screen-only-shell relative z-10 flex min-h-screen flex-col">
              <OceanNavigation />
              <OceanStage>{children}</OceanStage>
              <OceanFooter />
            </div>
          </SmoothScrollProvider>
        </OceanProvider>

        {/* Dedicated A4 Editorial Print Dossier for LMS VNU Mục VI */}
        <PrintableDossier />
      </body>
    </html>
  );
}
