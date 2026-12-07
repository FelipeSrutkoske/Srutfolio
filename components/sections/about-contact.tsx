import Image from "next/image";
import { getLocale } from "next-intl/server";
import { profile } from "@/data/profile";
import { ArrowUpRight } from "lucide-react";

export default async function AboutContact() {
  const en = (await getLocale()) === "en";
  return (
    <footer id="about" className="studio-contact">
      <div>
        <Image
          src="/fotoPerfilOficial.webp"
          width={110}
          height={110}
          alt="Felipe Srutkoske"
        />
        <div>
          <h2>{en ? "Contact" : "Contato"}</h2>
          <a className="email" href={"mailto:" + profile.email}>
            {profile.email}
          </a>
        </div>
      </div>
      <nav>
        <a href={profile.linkedinUrl}>
          LinkedIn <ArrowUpRight />
        </a>
        <a href={profile.githubUrl}>
          GitHub <ArrowUpRight />
        </a>
        <a href={profile.resumePath}>
          {en ? "Resume" : "Currículo"} <ArrowUpRight />
        </a>
      </nav>
    </footer>
  );
}
