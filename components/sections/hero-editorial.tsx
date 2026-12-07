"use client";

import dynamic from "next/dynamic";
import { useLocale } from "next-intl";
import { ArrowDownRight } from "lucide-react";
import { useEffect, useState } from "react";

const Robot = dynamic(() => import("@/components/webgl/hero-robot-3d"), {
  ssr: false,
});

export default function HeroEditorial() {
  const en = useLocale() === "en";
  const [motion, setMotion] = useState(false);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotion(!query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return (
    <section className="studio-cover">
      <div className="cover-inner">
        <div className="cover-orbit" aria-hidden="true" />
        <h1>
          <span>Felipe</span>Srutkoske
        </h1>
        <div
          className="robot-stage"
          aria-label={
            en ? "Mr. Bot, Felipe’s robot" : "Mr. Bot, o robô do Felipe"
          }
          role="group"
        >
          {motion && <Robot />}
        </div>
        <div className="cover-foot">
          <div>
            <p className="cover-role">
              {en ? "Fullstack developer" : "Desenvolvedor fullstack"}
            </p>
            <p>Campo Mourão, Paraná</p>
          </div>
          <nav aria-label={en ? "Explore my work" : "Conheça meu trabalho"}>
            <a className="cover-action" href="#works">
              {en ? "View projects" : "Ver projetos"} <ArrowDownRight />
            </a>
            <a href="#production">
              {en ? "My work at Skypass" : "Minha experiência na Skypass"}{" "}
              <ArrowDownRight size={18} />
            </a>
          </nav>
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
            <a key={title} href={"#" + title.toLowerCase()}>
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
