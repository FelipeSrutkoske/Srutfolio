import { getTranslations } from "next-intl/server";
import { profile } from "@/data/profile";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import CopyEmail from "@/components/copy-email";

export default async function AboutContact() {
  const t = await getTranslations("about");
  return (
    <footer id="contact" className="contact" aria-labelledby="contact-heading">
      <div className="wrap">
        <div className="contact-top">
          <div className="contact-copy">
            <h2 id="contact-heading">{t("heading")}</h2>
            <CopyEmail email={profile.email} />
          </div>
          <span className="editorial-mark contact-mark" aria-hidden="true">
            fs<span>.</span>
          </span>
        </div>
        <div className="contact-links">
          <div className="social-links">
            <a href={profile.linkedinUrl} className="text-link">
              LinkedIn <ArrowUpRight size={18} aria-hidden />
            </a>
            <a href={profile.githubUrl} className="text-link">
              GitHub <ArrowUpRight size={18} aria-hidden />
            </a>
          </div>
          <a className="to-top" href="#top" aria-label={t("toTop")}>
            <ArrowUp aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}
