import { ArrowUpRight, GitBranch, Route, ScanText } from "lucide-react";
import { getTranslations } from "next-intl/server";
import CopyCommand from "@/components/copy-command";
import ProjectCapture from "@/components/project-capture";
import { MergeDemo } from "@/components/ygg-preview";
import { getProjectBySlug } from "@/data/projects";
import { pick } from "@/lib/localize";
import { Link } from "@/navigation";

export default async function SelectedWorks({ locale }: { locale: string }) {
  const t = await getTranslations("works");
  const ygg = getProjectBySlug("ygg")!;
  const trackit = getProjectBySlug("trackit")!;
  const screens = trackit.media!.map((screen, index) => ({
    src: screen.src,
    caption: pick(locale, screen.caption!, screen.captionEn),
    alt: pick(locale, screen.alt, screen.altEn),
    width: 446,
    height: index === 0 ? 933 : 934,
  }));

  const works = [
    {
      slug: "ygg",
      title: ygg.title,
      project: ygg,
      icon: GitBranch,
      stack: ygg.stack.join(" · "),
      captures: [
        {
          src: "/projects/ygg-diff.webp",
          width: 1284,
          height: 836,
          caption: "Diff",
          alt: t("diffAlt"),
        },
        {
          src: "/ygg-conflict.webp",
          width: 1100,
          height: 600,
          caption: t("conflict"),
          alt: t("conflictAlt"),
        },
      ],
      demo: (
        <>
          <MergeDemo en={locale === "en"} />
          <CopyCommand
            command={ygg.installCommand!}
            copyLabel={t("copyCmd")}
            copiedLabel={t("copiedCmd")}
          />
        </>
      ),
    },
    {
      slug: "brokkr",
      title: "Brokkr",
      icon: ScanText,
      stack: t("private"),
      captures: [
        {
          src: "/brokkr-ats.webp",
          width: 3078,
          height: 2064,
          caption: t("analysis"),
          alt: t("atsAlt"),
        },
      ],
    },
    {
      slug: "trackit",
      title: trackit.title,
      project: trackit,
      icon: Route,
      stack: trackit.stack.slice(0, 5).join(" · "),
      captures: screens,
    },
  ];

  return (
    <section
      id="works"
      className="section wrap"
      aria-labelledby="works-heading"
    >
      <h2 id="works-heading">{t("selected")}</h2>
      {works.map(
        ({ slug, title, icon: Icon, project, stack, captures, demo }) => (
          <ProjectCapture
            key={slug}
            slug={slug}
            title={title}
            captures={captures}
            demo={demo}
            links={
              project && (
                <>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="text-link"
                  >
                    {t("viewCase")} <ArrowUpRight size={16} aria-hidden />
                  </Link>
                  <a href={project.links.repo} className="text-link">
                    {t("repo")} <ArrowUpRight size={16} aria-hidden />
                  </a>
                </>
              )
            }
          >
            <h3>
              <Icon strokeWidth={1.7} aria-hidden />
              {title}
            </h3>
            <p>{t(slug)}</p>
            <p className="stack-line">{stack}</p>
          </ProjectCapture>
        ),
      )}
    </section>
  );
}
