import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BIOMES, PROJECTS, getProjectBySlug } from "@/data/portfolio";
import { BiomeSpecialModule } from "@/components/projects/BiomeSpecialModule";
import { OceanicDocumentTheater } from "@/components/projects/OceanicDocumentTheater";
import { ProjectDetailScrollChoreography } from "@/components/projects/ProjectDetailScrollChoreography";
import { CurtainsWaveImage } from "@/components/ocean/CurtainsWaveImage";
import { WaterlineReveal } from "@/components/typography/KineticTypography";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Không tìm thấy dự án" };
  return {
    title: `${project.code}: ${project.title} (${project.depthLabel})`,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const biome = BIOMES[project.biomeId];
  const idx = PROJECTS.findIndex((p) => p.slug === project.slug);
  const prevProject = idx > 0 ? PROJECTS[idx - 1] : undefined;
  const nextProject =
    idx >= 0 && idx < PROJECTS.length - 1 ? PROJECTS[idx + 1] : undefined;

  const pressureAtm = (1 + project.depthMeters / 10).toFixed(1);
  // Split first two words as refined italic lead for magazine editorial contrast
  const titleWords = project.title.split(" ");
  const italicLead = titleWords.slice(0, 2).join(" ");
  const titleRest = titleWords.slice(2).join(" ");

  return (
    <div className="relative z-20 mx-auto max-w-6xl px-6 pb-20 pt-28 sm:px-10 sm:pt-36">
      <ProjectDetailScrollChoreography
        slug={project.slug}
        depthLabel={project.depthLabel}
        accentHex={biome.threeColors.accent}
      >
        <div className="space-y-14">
          {/* Borderless Editorial Depth Opening with Waterline Wipe & Museum Marginalia Plaque */}
          <header data-detail-header="true" className="space-y-10">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              {/* Primary Editorial Title & Lead Narrative */}
              <div
                data-detail-title="true"
                className="will-change-transform lg:col-span-8"
              >
                <p className="ocean-telemetry text-ocean-accent">
                  0{project.order} / 07 · {project.depthLabel} · {biome.zoneTitle}
                  {project.isExtension ? " · MỞ RỘNG" : ""}
                </p>

                <WaterlineReveal
                  as="h1"
                  className="font-editorial mt-3 text-[clamp(2.35rem,5vw,4.15rem)] font-normal leading-[1.2] text-ocean-ink"
                >
                  <span className="italic">{italicLead}</span>
                  {titleRest ? (
                    <>
                      {" "}
                      <span className="font-medium">{titleRest}</span>
                    </>
                  ) : null}
                </WaterlineReveal>

                <p className="ocean-body mt-4 text-ocean-ink-muted">
                  {project.subtitle}
                </p>
              </div>

              {/* Museum Marginalia Exhibit Plaque (JetBrains Mono telemetry cleanly separated from narrative) */}
              <aside
                data-detail-plaque="true"
                aria-label="Chú giải trưng bày bài tập"
                className="border-t border-ocean-border pt-4 will-change-transform lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-1"
              >
                <p className="ocean-telemetry text-[10.5px] text-ocean-accent">
                  THUYẾT MINH MẪU VẬT
                </p>
                <dl className="mt-3.5 space-y-2.5 font-mono text-[11.5px] leading-relaxed">
                  <div
                    data-detail-plaque-row="true"
                    className="flex items-baseline justify-between gap-4 border-b border-ocean-border/60 pb-2"
                  >
                    <dt className="tracking-[0.12em] text-ocean-ink-muted">MÃ BÀI</dt>
                    <dd className="text-right tabular-nums text-ocean-ink">
                      {project.code}
                    </dd>
                  </div>
                  <div
                    data-detail-plaque-row="true"
                    className="flex items-baseline justify-between gap-4 border-b border-ocean-border/60 pb-2"
                  >
                    <dt className="tracking-[0.12em] text-ocean-ink-muted">ĐỘ SÂU</dt>
                    <dd className="text-right tabular-nums text-ocean-accent">
                      {project.depthLabel} · {pressureAtm} atm
                    </dd>
                  </div>
                  <div
                    data-detail-plaque-row="true"
                    className="flex items-baseline justify-between gap-4 border-b border-ocean-border/60 pb-2"
                  >
                    <dt className="tracking-[0.12em] text-ocean-ink-muted">TẦNG BIỂN</dt>
                    <dd className="text-right text-ocean-ink">{biome.zoneTitle}</dd>
                  </div>
                  <div data-detail-plaque-row="true" className="pt-0.5">
                    <dt className="tracking-[0.12em] text-ocean-ink-muted">
                      CÔNG CỤ / NGUỒN CHÍNH
                    </dt>
                    <dd className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1 text-[11px] text-ocean-ink/90">
                      {project.tools.map((tool, i) => (
                        <span key={tool}>
                          {tool}
                          {i < project.tools.length - 1 ? " ·" : ""}
                        </span>
                      ))}
                    </dd>
                  </div>
                </dl>
              </aside>
            </div>

            {/* Full-Width Unboxed Wave-Distorted Academic Subject Plate with Scroll Aperture */}
            <div>
              <div data-detail-plate="true" className="will-change-transform">
                <CurtainsWaveImage
                  src={project.imagePath}
                  alt={`${biome.zoneTitle} — ${project.title}`}
                  topHex={biome.threeColors.fog}
                  bottomHex={biome.threeColors.bg}
                  accentHex={biome.threeColors.accent}
                  className="aspect-[16/9] max-h-[460px] w-full"
                />
              </div>
              <p
                data-detail-plate-caption="true"
                className="ocean-telemetry mt-2.5 text-[10.5px] text-ocean-ink-muted/85 will-change-transform"
              >
                HỆ SINH THÁI TẦNG {project.depthLabel}: {biome.speciesLabel}
              </p>
            </div>
          </header>

          {/* Bespoke Scroll-Auto Interaction for this specific lesson */}
          <BiomeSpecialModule project={project} />

          {/* Centerpiece: Unaltered Original Google Drive Iframe + Minimal Prev/Next Glide */}
          <div data-detail-theater="true" className="will-change-transform">
            <OceanicDocumentTheater
              project={project}
              prevProject={prevProject}
              nextProject={nextProject}
            />
          </div>
        </div>
      </ProjectDetailScrollChoreography>
    </div>
  );
}
