import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n";
import EditorialNav from "@/components/editorial-nav";
import HeroEditorial from "@/components/sections/hero-editorial";
import SelectedWorks from "@/components/sections/selected-works";
import OtherProjects from "@/components/sections/other-projects";
import ProductionExperience from "@/components/sections/production-experience";
import About from "@/components/sections/about";
import AboutContact from "@/components/sections/about-contact";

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

  return (
    <>
      <EditorialNav />
      <main className="night portfolio">
        <HeroEditorial />
        <div className="works-stage">
          <SelectedWorks locale={locale} />
          <OtherProjects />
        </div>
        <ProductionExperience locale={locale} />
        <About locale={locale} />
      </main>
      <AboutContact />
    </>
  );
}
