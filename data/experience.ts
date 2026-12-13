export interface ProductionStory {
  id: string;
  tag: string;
  tagEn: string;
  title: string;
  titleEn: string;
  outcomeHighlight: string;
  outcomeHighlightEn: string;
  context: string;
  contextEn: string;
  execution: string;
  executionEn: string;
  outcome: string;
  outcomeEn: string;
  stack: string[];
}

export interface ProductionExperienceData {
  company: string;
  role: string;
  roleEn: string;
  period: string;
  periodEn: string;
  summary: string;
  summaryEn: string;
  stack: string[];
  stories: ProductionStory[];
}

export const productionExperience: ProductionExperienceData = {
  company: "Skypass System",
  role: "Analista de Sistemas (Sustentação, Infraestrutura & Desenvolvimento)",
  roleEn: "Systems Analyst (Support, Infrastructure & Development)",
  period: "08/2025 — 08/2026",
  periodEn: "Aug 2025 — Aug 2026",
  summary:
    "Desenvolvimento, evolução e sustentação de sistemas corporativos multi-empresa em ambiente de produção. Atuação direta em investigação de incidentes envolvendo aplicação, banco de dados (MySQL e Oracle), regras de negócio e servidores Linux via SSH.",
  summaryEn:
    "Development, maintenance, and production support of multi-tenant enterprise systems. Hands-on incident investigation across application code, relational databases (MySQL and Oracle), business rules, and Linux servers over SSH.",
  stack: [
    "PHP",
    "Node.js",
    "Angular",
    "MySQL",
    "Oracle",
    "Linux / SSH",
    "Python",
    "Git",
  ],
  stories: [
    {
      id: "service-order",
      tag: "Entrega ponta a ponta",
      tagEn: "End-to-end delivery",
      title: "Módulo de Ordem de Serviço do zero",
      titleEn: "Service Order module from scratch",
      outcomeHighlight: "Zero incidentes pós-deploy",
      outcomeHighlightEn: "Zero post-deploy incidents",
      context:
        "Um cliente precisava acompanhar as ordens de serviço dentro do ERP.",
      contextEn: "A client needed to track service orders inside the ERP.",
      execution:
        "Modelei as tabelas e restrições em MySQL e Oracle, implementei o backend em PHP e criei as telas e integrações. Também testei o módulo e fiz o deploy via SSH.",
      executionEn:
        "I designed the tables and constraints in MySQL and Oracle, built the PHP backend, screens and integrations, tested the module and deployed it over SSH.",
      outcome:
        "O cliente passou a usar o módulo diariamente, sem incidentes após a publicação.",
      outcomeEn:
        "The client adopted the module for daily use with no incidents after release.",
      stack: ["PHP", "MySQL", "Oracle", "Linux SSH"],
    },
    {
      id: "billing-alerts",
      tag: "Multi-empresa · Backend",
      tagEn: "Multi-tenant · Backend",
      title: "Alertas automatizados de faturamento",
      titleEn: "Automated multi-tenant billing alerts",
      outcomeHighlight: "Zero reenvios manuais",
      outcomeHighlightEn: "Zero manual resends",
      context:
        "Quase todo dia, a equipe conferia e reenviava alertas de faturamento, empresa por empresa.",
      contextEn:
        "Almost every day, the team checked and resent billing alerts one company at a time.",
      execution:
        "Criei uma API em Node.js que consulta vendas e cancelamentos de passagens por empresa e envia os valores e percentuais por e-mail aos usuários cadastrados. Implementei as consultas SQL, o envio com Nodemailer e o deploy.",
      executionEn:
        "I built a Node.js API that queries ticket sales and cancellations for each company and emails totals and percentages to registered users. I wrote the SQL queries, integrated Nodemailer and deployed the service.",
      outcome: "A equipe deixou de fazer os reenvios manuais.",
      outcomeEn: "The team no longer had to resend alerts manually.",
      stack: ["Node.js", "Nodemailer", "SQL", "Deploy Linux"],
    },
    {
      id: "ops-automation",
      tag: "Automação & Confiabilidade",
      tagEn: "Automation & Reliability",
      title: "Monitoramento de disco em VMs e validação de importações",
      titleEn: "VM disk monitoring & cross-database import validation",
      outcomeHighlight: "Checagem automática via SSH",
      outcomeHighlightEn: "Automated SSH checks",
      context:
        "A equipe precisava conferir o espaço em disco de várias máquinas virtuais e validar importações entre bases de clientes.",
      contextEn:
        "Critical infrastructure checks and client data imports required repetitive manual verification across multiple servers and databases.",
      execution:
        "Escrevi scripts em Python para consultar as VMs Linux via SSH e uma rotina em JavaScript para comparar os dados importados.",
      executionEn:
        "Wrote Python scripts to monitor disk usage across Linux VMs over SSH and JavaScript tooling to automatically verify data imports between client databases.",
      outcome:
        "Com essas checagens, conseguimos antecipar problemas de disco cheio e identificar divergências que passavam despercebidas nas importações.",
      outcomeEn:
        "These checks helped us spot disks nearing capacity and catch discrepancies that had previously gone unnoticed during imports.",
      stack: ["Python", "SSH", "JavaScript", "Linux"],
    },
    {
      id: "linux-security",
      tag: "Incidente em produção",
      tagEn: "Production incident",
      title: "Investigação de incidente em servidor Linux",
      titleEn: "Linux server incident investigation",
      outcomeHighlight: "Apoio à contenção",
      outcomeHighlightEn: "Supported incident containment",
      context:
        "Um servidor de produção começou a se comportar de forma incomum.",
      contextEn: "A production Linux server showed unusual behavior.",
      execution:
        "Ao analisar processos e acessos, identifiquei sinais de mineração de criptomoedas e documentei o que encontrei.",
      executionEn:
        "I reviewed processes and access records, identified signs of cryptocurrency mining and documented my findings.",
      outcome: "A equipe usou os achados para conter o incidente.",
      outcomeEn: "The team used the findings to contain the incident.",
      stack: ["Linux", "SSH", "Segurança", "Troubleshooting"],
    },
  ],
};

export const education = {
  degree: "Tecnólogo em Análise e Desenvolvimento de Sistemas",
  degreeEn: "Associate Degree in Systems Analysis and Development",
  institution: "Centro Universitário Integrado",
  status: "Concluído",
  statusEn: "Completed",
};

export const languages = [
  {
    name: "Português",
    nameEn: "Portuguese",
    level: "Nativo",
    levelEn: "Native",
  },
  {
    name: "Inglês",
    nameEn: "English",
    level:
      "B2 (CEFR) — leitura técnica, escrita e comunicação para times remotos",
    levelEn:
      "B2 (CEFR) — technical writing, documentation, and remote collaboration",
  },
];
