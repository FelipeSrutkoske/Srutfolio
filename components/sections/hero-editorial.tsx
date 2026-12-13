"use client";

import { profile } from "@/data/profile";
import dynamic from "next/dynamic";
import { useLocale } from "next-intl";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";

const Robot = dynamic(() => import("@/components/webgl/hero-robot-3d"), {
  ssr: false,
});

export default function HeroEditorial() {
  const en = useLocale() === "en";
  const [original, setOriginal] = useState(false);
  const [motion, setMotion] = useState(false);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setOriginal(
        new URLSearchParams(location.search).get("bot") === "original",
      );
      setMotion(!query.matches);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return (
    <section className="studio-cover" id="bot">
      <div className="cover-inner">
        <div className="cover-copy">
          <h1>
            <span>Felipe</span>Srutkoske<i>.</i>
          </h1>
          <p className="cover-role">
            {en ? "Fullstack developer" : "Desenvolvedor fullstack"}
          </p>
          <p className="cover-line">
            {en
              ? "From Git tools to ERP systems in production."
              : "De ferramentas para Git a sistemas ERP em produção."}
          </p>
          <nav
            className="cover-foot"
            aria-label={en ? "Explore my work" : "Conheça meu trabalho"}
          >
            <a className="cover-action" href="#works">
              {en ? "View projects" : "Ver projetos"}{" "}
              <ArrowDownRight size={19} />
            </a>
            <a href={profile.resumePath}>
              {en ? "Résumé" : "Currículo"} <ArrowUpRight size={18} />
            </a>
          </nav>
        </div>
        <div
          className="robot-stage"
          data-original={original}
          aria-label={
            en ? "Mr. Bot, Felipe’s robot" : "Mr. Bot, o robô do Felipe"
          }
          role="group"
        >
          <div className="cover-orbit" aria-hidden="true" />
          {motion && <Robot original={original} />}
        </div>
        <div className="cover-index">
          {[
            ["Ygg", en ? "Git in the terminal" : "Git no terminal"],
            [
              "Brokkr",
              en ? "Résumés for tech jobs" : "Currículos para vagas de tech",
            ],
            [
              "TrackIt",
              en
                ? "Dispatch and delivery tracking"
                : "Despacho e rastreio de entregas",
            ],
          ].map(([title, description]) => (
            <a
              data-project={title}
              key={title}
              href={"#" + title.toLowerCase()}
            >
              <strong>{title}</strong>
              <span>{description}</span>
              <ArrowDownRight size={18} />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
