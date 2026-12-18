import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BIOMES, PROJECTS, getProjectBySlug } from "@/data/portfolio";
import { BiomeSpecialModule } from "@/components/projects/BiomeSpecialModule";
import { OceanicDocumentTheater } from "@/components/projects/OceanicDocumentTheater";
import { CurtainsWaveImage } from "@/components/ocean/CurtainsWaveImage";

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

  return (
    <div className="relative z-20 mx-auto max-w-6xl space-y-14 px-6 pb-20 pt-28 sm:px-10 sm:pt-36">
      {/* Borderless Editorial Depth Opening */}
      <header className="grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="font-mono text-xs tracking-[0.22em] text-ocean-accent">
            {project.depthLabel} · {biome.zoneTitle}
            {project.isExtension ? " · BONUS" : ""}
          </p>

          <h1 className="font-editorial mt-3 text-4xl font-normal leading-[1.08] text-ocean-ink sm:text-5xl lg:text-6xl">
            {project.title}
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ocean-ink-muted sm:text-base">
            {project.subtitle}
          </p>

          <p className="font-mono mt-5 text-[11px] text-ocean-ink-muted/80">
            {project.code} · {project.tools.join(" · ")}
          </p>
        </div>

        {/* Unboxed Wave-Distorted Biome Plate */}
        <div className="lg:col-span-5">
          <CurtainsWaveImage
            src={project.imagePath}
            alt={biome.zoneTitle}
            topHex={biome.threeColors.fog}
            bottomHex={biome.threeColors.bg}
            accentHex={biome.threeColors.accent}
            className="aspect-[16/10] w-full"
          />
          <p className="font-mono mt-2.5 text-[10px] tracking-[0.16em] text-ocean-ink-muted/80">
            SINH VẬT TẦNG {project.depthLabel}: {project.species}
          </p>
        </div>
      </header>

      {/* Bespoke Zero-Button Gesture Interaction for this specific lesson */}
      <BiomeSpecialModule project={project} />

      {/* Centerpiece: Unaltered Original Google Drive Iframe + Minimal Prev/Next Glide */}
      <OceanicDocumentTheater
        project={project}
        prevProject={prevProject}
        nextProject={nextProject}
      />
    </div>
  );
}
