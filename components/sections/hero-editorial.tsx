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
          <nav aria-label={en ? "Selected projects" : "Projetos selecionados"}>
            {["Ygg", "Brokkr", "TrackIt"].map((name) => (
              <a key={name} href={"#" + name.toLowerCase()}>
                {name}
                <ArrowDownRight size={16} />
              </a>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
