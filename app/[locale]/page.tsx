import Image from "next/image";
import { setRequestLocale } from "next-intl/server";
import { ArrowUpRight, GitBranch, MapPin, CornerDownRight } from "lucide-react";
import { routing } from "@/i18n";
import { Link } from "@/navigation";
import EditorialNav from "@/components/editorial-nav";
import HeroEditorial from "@/components/sections/hero-editorial";
import AboutContact from "@/components/sections/about-contact";
import YggPreview from "@/components/ygg-preview";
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
            <div className="terminal-mount">
              <YggPreview en={en} />
              <CopyCommand
                command={ygg.installCommand!}
                copyLabel={en ? "Copy" : "Copiar"}
                copiedLabel={en ? "Copied" : "Copiado"}
              />
            </div>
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
            <figure className="brokkr-paper">
              <figcaption>
                Brokkr{" "}
                <span>{en ? "Sample review" : "Exemplo de revisão"}</span>
              </figcaption>
              <dl>
                <dt>{en ? "Opening" : "Vaga"}</dt>
                <dd>Backend · Go + PostgreSQL</dd>
                <dt>
                  {en ? "Candidate’s experience" : "Experiência da candidata"}
                </dt>
                <dd>
                  {en
                    ? "Built a Git tool in Go."
                    : "Criei uma ferramenta de Git em Go."}
                </dd>
                <dt>
                  {en ? "Check before exporting" : "Revisar antes de exportar"}
                </dt>
                <dd>
                  <mark>PostgreSQL</mark>{" "}
                  {en
                    ? "is missing from this profile."
                    : "não aparece neste perfil."}
                </dd>
              </dl>
            </figure>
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
            <figure className="route-sheet">
              <figcaption>
                <MapPin />
                {en
                  ? "Delivery #42 · sample data"
                  : "Entrega #42 · dados de exemplo"}
              </figcaption>
              <Image
                src="/trackit-dispatch.webp"
                width={425}
                height={325}
                alt={
                  en
                    ? "TrackIt dispatch screen showing delivery 42 waiting for a driver."
                    : "Painel do TrackIt com a entrega 42 aguardando um motorista."
                }
              />
              <ol>
                <li>
                  <small>
                    {en
                      ? "Driver’s app · route diagram"
                      : "App do motorista · diagrama da rota"}
                  </small>
                  <strong>Rua das Flores, 120</strong>
                </li>
              </ol>
            </figure>
          </article>
          <section id="production" className="experience-note">
            <CornerDownRight aria-hidden />
            <div>
              <h2>Skypass System</h2>
              <p>
                {en
                  ? "The team used to check billing alerts and resend them client by client. I wrote the Node.js service that sends the right email to each recipient automatically."
                  : "A equipe conferia os alertas de faturamento e reenviava os e-mails cliente por cliente. Escrevi o serviço em Node.js que passou a fazer esses envios automaticamente."}
              </p>
              <small>
                {en ? "Systems analyst" : "Analista de sistemas"} · 2025–2026
              </small>
            </div>
          </section>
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
      </main>
      <AboutContact />
    </>
  );
}
