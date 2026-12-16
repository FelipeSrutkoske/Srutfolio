import Image from "next/image";
import { MergeDemo } from "@/components/ygg-preview";
import TrackItScreens from "@/components/trackit-screens";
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
  const trackit = getProjectBySlug("trackit")!;
  return (
    <>
      <EditorialNav />
      <main>
        <HeroEditorial />
        <ProductionExperience locale={locale} />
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
              demo={<MergeDemo en={en} />}
              captures={[
                {
                  caption: "Diff / Go",
                  src: "/projects/ygg-diff.webp",
                  width: 1284,
                  height: 836,
                  alt: en
                    ? "Ygg shows changed files alongside a Go diff"
                    : "Ygg mostra a lista de arquivos alterados ao lado de um diff em Go",
                },
              ]}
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
              captures={[
                {
                  caption: en
                    ? "Sample ATS analysis"
                    : "Exemplo de análise ATS",
                  src: "/brokkr-ats.webp",
                  width: 3078,
                  height: 2064,
                  alt: en
                    ? "Brokkr’s demo compares a résumé with a job’s requirements and highlights a gap in OpenTelemetry."
                    : "A demonstração do Brokkr compara um currículo com os requisitos da vaga e aponta uma lacuna em OpenTelemetry.",
                },
              ]}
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
                <a href={trackit.links.repo}>
                  GitHub <ArrowUpRight />
                </a>
              </div>
            </div>
            <TrackItScreens locale={locale} media={trackit.media ?? []} />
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
        <section className="about-copy" id="about">
          <Image
            src="/fotoPerfilOficial.webp"
            alt="Felipe Srutkoske"
            width={448}
            height={598}
            sizes="(max-width:720px) 45vw, 360px"
          />
          <div>
            <h2>{en ? "About me" : "Sobre mim"}</h2>
            {en ? (
              <>
                <p>
                  A developer focused on transforming problems into functional systems and bringing projects to life, from data modeling to deployment in production. With a degree in Systems Analysis and Development, I have experience both in diagnosing and maintaining live systems and in building complete products from the ground up. I primarily work with Go, TypeScript, SQL databases (PostgreSQL, MySQL, Oracle), Linux, and Docker, always prioritizing clarity, security, and ease of maintenance.
                </p>
                <p>
                  In <a href="#ygg">Ygg</a>, that meant putting both versions of
                  a file side by side so I could resolve a Git conflict without
                  leaving the terminal.
                </p>
                <p>
                  With <a href="#bot">Mr. Bot</a>, it meant figuring out when a
                  robot should sit still. The first version was so busy jumping
                  and spinning that he barely noticed you. Now he pauses to
                  follow your cursor.
                </p>
              </>
            ) : (
              <>
                <p>
                  Desenvolvedor focado em transformar problemas em sistemas funcionais e tirar projetos do papel, da modelagem de dados ao deploy em produção. Formado em Análise e Desenvolvimento de Sistemas, tenho vivência tanto no diagnóstico e sustentação de sistemas em operação quanto na construção de produtos completos do zero. Trabalho principalmente com Go, TypeScript, bancos SQL (PostgreSQL, MySQL, Oracle), Linux e Docker, sempre priorizando clareza, segurança e manutenção simples.
                </p>
                <p>
                  No <a href="#ygg">Ygg</a>, eu queria resolver conflitos do Git
                  sem sair do terminal. Coloquei as duas versões do arquivo lado
                  a lado pra poder comparar e escolher o que manter, trecho por
                  trecho.
                </p>
                <p>
                  Com o <a href="#bot">Mr. Bot</a>, o desafio foi descobrir
                  quando um robô deve ficar quieto. Na primeira versão, ele
                  pulava e girava tanto que mal olhava pra você. Agora ele
                  para pra acompanhar o cursor.
                </p>
              </>
            )}
          </div>
        </section>
      </main>
      <AboutContact />
    </>
  );
}
