import ProjectCapture from "@/components/project-capture";
import ProductionExperience from "@/components/sections/production-experience";
import { setRequestLocale } from "next-intl/server";
import { ArrowUpRight, GitBranch } from "lucide-react";
import { routing } from "@/i18n";
import { Link } from "@/navigation";
import EditorialNav from "@/components/editorial-nav";
import HeroEditorial from "@/components/sections/hero-editorial";
import AboutContact from "@/components/sections/about-contact";
import CopyCommand from "@/components/copy-command";
import { getProjectBySlug } from "@/data/projects";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const en = locale === "en";
  const ygg = getProjectBySlug("ygg")!;
  return (
    <>
      <EditorialNav />
      <main>
        <HeroEditorial />
        <div id="works" className="collection">
          <h2 className="collection-heading">
            {en ? "Selected projects" : "Projetos selecionados"}
          </h2>
          <article className="project-spread" id="ygg">
            <div className="project-copy">
              <p className="medium">
                <GitBranch size={17} /> Go / Terminal
              </p>
              <h2>Ygg</h2>
              <p>
                {en
                  ? "Two branches changed the same line. Ygg puts both versions side by side so you can choose what to keep, one chunk at a time."
                  : "Duas branches mudaram a mesma linha. O Ygg coloca as versões lado a lado para você escolher o que fica, trecho por trecho."}
              </p>
              <div className="work-links">
                <Link href="/projects/ygg">
                  {en ? "Inside Ygg" : "Por dentro do Ygg"} <ArrowUpRight />
                </Link>
                <a href={ygg.links.repo}>
                  GitHub <ArrowUpRight />
                </a>
              </div>
            </div>
            <ProjectCapture
              title="Ygg"
              caption="demo / config.go"
              src="/ygg-conflict.webp"
              alt={
                en
                  ? "Two versions of config.go in Ygg"
                  : "Duas versões de config.go no Ygg"
              }
              en={en}
            >
              <CopyCommand
                command={ygg.installCommand!}
                copyLabel={en ? "Copy" : "Copiar"}
                copiedLabel={en ? "Copied" : "Copiado"}
              />
            </ProjectCapture>
          </article>
          <article className="project-spread brokkr" id="brokkr">
            <div className="project-copy">
              <p className="medium">
                {en ? "Independent product" : "Produto independente"}
              </p>
              <h2>Brokkr</h2>
              <p>
                {en
                  ? "Paste a job opening and compare it with your experience. Brokkr flags what’s missing so you can review it before exporting your résumé."
                  : "Cole uma vaga e compare com a sua experiência. O Brokkr aponta o que ficou de fora para você revisar antes de baixar o currículo."}
              </p>
            </div>
            <ProjectCapture
              title="Brokkr"
              caption={en ? "Product preview" : "Prévia comercial"}
              src="/brokkr-preview.webp"
              alt={
                en
                  ? "Brokkr’s product landing page"
                  : "Página de apresentação do Brokkr"
              }
              en={en}
            >
              <p>
                {en
                  ? "Independent SaaS · Private source"
                  : "SaaS independente · Código privado"}
              </p>
            </ProjectCapture>
          </article>
          <article className="project-spread" id="trackit">
            <div className="project-copy">
              <p className="medium">
                {en ? "Capstone project" : "Trabalho de conclusão de curso"}
              </p>
              <h2>TrackIt</h2>
              <p>
                {en
                  ? "The dispatcher assigns a delivery on the web. The driver opens it on their phone and checks the route. I built both sides for my capstone."
                  : "A operação despacha uma entrega pelo painel. O motorista abre o app e consulta a rota. Fiz os dois lados desse percurso no meu TCC."}
              </p>
              <div className="work-links">
                <Link href="/projects/trackit">
                  {en ? "Explore TrackIt" : "Conhecer o TrackIt"}{" "}
                  <ArrowUpRight />
                </Link>
              </div>
            </div>
            <ProjectCapture
              title="TrackIt"
              caption={en ? "Dispatch dashboard" : "Painel de despacho"}
              src="/trackit-dispatch.webp"
              alt={
                en
                  ? "Delivery 42 waiting for a driver, sample data"
                  : "Entrega 42 aguardando motorista, dados de exemplo"
              }
              en={en}
            >
              <a href={getProjectBySlug("trackit")!.links.repo}>
                {en ? "View source on GitHub" : "Ver código no GitHub"}{" "}
                <ArrowUpRight size={16} />
              </a>
            </ProjectCapture>
          </article>
          <aside className="other-work">
            <Link href="/projects/vehigo">
              VehiGo <span>Redis / Nginx</span>
              <ArrowUpRight />
            </Link>
            <Link href="/projects/look4">
              Look4 <span>Rust / GTK</span>
              <ArrowUpRight />
            </Link>
          </aside>
        </div>
        <ProductionExperience locale={locale} />
      </main>
      <AboutContact />
    </>
  );
}
