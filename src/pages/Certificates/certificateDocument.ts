import evoLogo from "@/assets/logo.png";
import { formatDate } from "@/lib/format";

/**
 * Documento do certificado de conclusão (A4 paisagem).
 *
 * Uma única fonte de verdade: o mesmo HTML é exibido na pré-visualização (iframe em
 * escala) e enviado para a impressão / "Salvar como PDF". Os dados vêm sempre do
 * sistema: nome do aluno (perfil), título do curso e data de emissão do certificado
 * (gravada automaticamente quando o aluno conclui 100% do curso).
 */
export type CertificateData = {
  studentName: string;
  course: string;
  /** certificados.data_emissao */
  completedAt: string;
};

/** Tamanho de uma folha A4 paisagem em pixels CSS (96 dpi). */
export const A4_LANDSCAPE_PX = { width: 1123, height: 794 } as const;

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

/** Reduz a fonte de textos longos para que caibam sem cortes na folha. */
const nameSize = (text: string) => {
  const n = text.trim().length;
  if (n <= 28) return 34;
  if (n <= 40) return 30;
  if (n <= 55) return 25;
  if (n <= 80) return 21;
  return 17;
};

const courseSize = (text: string) => {
  const n = text.trim().length;
  if (n <= 40) return 22;
  if (n <= 70) return 19;
  if (n <= 100) return 16;
  return 14;
};

const absoluteUrl = (path: string) =>
  typeof window === "undefined" ? path : new URL(path, window.location.href).href;

export const certificateFileTitle = (data: CertificateData) =>
  `Certificado - ${data.course} - ${data.studentName}`;

export function buildCertificateHtml(data: CertificateData): string {
  const studentName = data.studentName.trim();
  const course = data.course.trim();
  const date = formatDate(data.completedAt, { day: "2-digit", month: "long", year: "numeric" });
  const logo = escapeHtml(absoluteUrl(evoLogo));

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(certificateFileTitle({ ...data, studentName, course }))}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap" />
<style>
  @page { size: A4 landscape; margin: 0; }

  * { box-sizing: border-box; }

  html, body {
    margin: 0;
    padding: 0;
    width: 297mm;
    height: 210mm;
    overflow: hidden;
    background: #ffffff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  body {
    font-family: "Inter", "Segoe UI", Arial, sans-serif;
    color: #0f172a;
  }

  .page {
    position: relative;
    width: 297mm;
    height: 210mm;
    overflow: hidden;
    background:
      radial-gradient(circle at 0% 0%, rgba(37, 99, 235, 0.10), transparent 32%),
      radial-gradient(circle at 100% 100%, rgba(124, 58, 237, 0.12), transparent 34%),
      #ffffff;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  /* Moldura com o degradê da marca (azul → roxo) e filete interno discreto. */
  .frame {
    position: absolute;
    inset: 7mm;
    border: 1.4mm solid transparent;
    border-image: linear-gradient(135deg, #2563eb, #4f46e5 50%, #7c3aed) 1;
  }

  .frame::after {
    content: "";
    position: absolute;
    inset: 2.6mm;
    border: 0.3mm solid #c7d2fe;
  }

  /* Constelação de pontos inspirada na logo, nos cantos. */
  .dots { position: absolute; width: 34mm; height: 34mm; }
  .dots i { position: absolute; display: block; border-radius: 50%; }
  .dots.tl { top: 13mm; left: 13mm; }
  .dots.br { bottom: 13mm; right: 13mm; transform: rotate(180deg); }
  .dots i:nth-child(1) { width: 3.2mm; height: 3.2mm; top: 0; left: 0; background: #2563eb; opacity: .55; }
  .dots i:nth-child(2) { width: 2mm; height: 2mm; top: 1mm; left: 8mm; background: #4f46e5; opacity: .45; }
  .dots i:nth-child(3) { width: 1.4mm; height: 1.4mm; top: 7mm; left: 2mm; background: #7c3aed; opacity: .40; }
  .dots i:nth-child(4) { width: 1mm; height: 1mm; top: 2.5mm; left: 14mm; background: #7c3aed; opacity: .35; }
  .dots i:nth-child(5) { width: 1mm; height: 1mm; top: 13mm; left: 1mm; background: #2563eb; opacity: .30; }

  .content {
    position: absolute;
    inset: 16mm 30mm 15mm;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  header { display: flex; flex-direction: column; align-items: center; gap: 2.2mm; }

  .logo { display: block; height: 21mm; width: auto; }

  .brand {
    font-family: "Space Grotesk", "Segoe UI", Arial, sans-serif;
    font-weight: 700;
    font-size: 11pt;
    letter-spacing: 0.42em;
    margin-right: -0.42em; /* compensa o espaçamento após a última letra */
    color: #3730a3;
  }

  main {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 0;
  }

  h1 {
    margin: 0;
    font-family: "Space Grotesk", "Segoe UI", Arial, sans-serif;
    font-weight: 700;
    font-size: 40pt;
    line-height: 1;
    letter-spacing: 0.16em;
    margin-right: -0.16em;
    color: #1e1b4b;
  }

  .subtitle {
    display: flex;
    align-items: center;
    gap: 5mm;
    margin-top: 3.5mm;
    font-family: "Space Grotesk", "Segoe UI", Arial, sans-serif;
    font-weight: 600;
    font-size: 12.5pt;
    letter-spacing: 0.38em;
    color: #4f46e5;
  }

  .subtitle .rule { display: block; width: 22mm; height: 0.5mm; border-radius: 1mm; }
  .subtitle .rule.left { background: linear-gradient(90deg, transparent, #2563eb); }
  .subtitle .rule.right { background: linear-gradient(90deg, #7c3aed, transparent); }
  .subtitle span.text { margin-right: -0.38em; }

  .lead {
    margin: 0;
    font-size: 12.5pt;
    line-height: 1.5;
    color: #475569;
  }

  .lead.first { margin-top: 10mm; }

  .name {
    margin: 3mm 0 0;
    max-width: 225mm;
    font-family: "Space Grotesk", "Segoe UI", Arial, sans-serif;
    font-weight: 700;
    line-height: 1.15;
    color: #0f172a;
    overflow-wrap: anywhere;
  }

  .name-bar {
    width: 70mm;
    height: 0.9mm;
    margin: 3.5mm auto 6mm;
    border-radius: 1mm;
    background: linear-gradient(90deg, #2563eb, #7c3aed);
  }

  .course {
    margin: 2.5mm 0 2.5mm;
    max-width: 215mm;
    font-family: "Space Grotesk", "Segoe UI", Arial, sans-serif;
    font-weight: 600;
    line-height: 1.2;
    color: #4338ca;
    overflow-wrap: anywhere;
  }

  footer {
    width: 100%;
    padding: 0 6mm;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: end;
    gap: 10mm;
  }

  .info { display: flex; flex-direction: column; gap: 1.2mm; }
  .info.left { align-items: flex-start; text-align: left; }
  .info.right { align-items: flex-end; text-align: right; }

  .info .line { width: 62mm; height: 0.3mm; background: #cbd5e1; margin-bottom: 2mm; }

  .info .label {
    font-size: 8pt;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #64748b;
  }

  .info .value {
    font-family: "Space Grotesk", "Segoe UI", Arial, sans-serif;
    font-weight: 600;
    font-size: 12.5pt;
    color: #1e1b4b;
  }

  .logo-small { display: block; height: 12mm; width: auto; opacity: .9; }

  @media screen {
    html, body { background: #ffffff; }
  }
</style>
</head>
<body>
  <div class="page">
    <div class="frame"></div>
    <div class="dots tl"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="dots br"><i></i><i></i><i></i><i></i><i></i></div>

    <div class="content">
      <header>
        <img class="logo" src="${logo}" alt="Evolua Digital" />
        <div class="brand">EVOLUA DIGITAL</div>
      </header>

      <main>
        <h1>CERTIFICADO</h1>
        <div class="subtitle">
          <span class="rule left"></span><span class="text">DE CONCLUSÃO</span><span class="rule right"></span>
        </div>

        <p class="lead first">Certificamos que</p>
        <p class="name" style="font-size:${nameSize(studentName)}pt">${escapeHtml(studentName)}</p>
        <div class="name-bar"></div>

        <p class="lead">concluiu com êxito o curso</p>
        <p class="course" style="font-size:${courseSize(course)}pt">${escapeHtml(course)}</p>
        <p class="lead">oferecido pelo projeto social Evolua Digital.</p>
      </main>

      <footer>
        <div class="info left">
          <span class="line"></span>
          <span class="label">Data de conclusão</span>
          <span class="value">${escapeHtml(date)}</span>
        </div>
        <img class="logo-small" src="${logo}" alt="" />
        <div class="info right">
          <span class="line"></span>
          <span class="label">Emitido por</span>
          <span class="value">Projeto social Evolua Digital</span>
        </div>
      </footer>
    </div>
  </div>
</body>
</html>`;
}

/** Fontes da identidade visual usadas no certificado. */
export const CERTIFICATE_FONTS = [
  '700 40pt "Space Grotesk"',
  '600 12pt "Space Grotesk"',
  '400 12pt "Inter"',
  '600 12pt "Inter"',
];

/** Espera as fontes e a logo carregarem (no máximo 4 s, para funcionar também offline). */
async function waitForAssets(doc: Document) {
  const images = Array.from(doc.images).map((img) =>
    img.complete ? Promise.resolve() : img.decode().catch(() => undefined),
  );
  // Solicita explicitamente as fontes usadas (o download só começa quando pedidas).
  const fonts = doc.fonts
    ? Promise.all(CERTIFICATE_FONTS.map((font) => doc.fonts.load(font).catch(() => []))).then(
        () => doc.fonts.ready,
      )
    : Promise.resolve();
  await Promise.race([
    Promise.all([fonts, ...images]),
    new Promise((resolve) => setTimeout(resolve, 4000)),
  ]);
}

/**
 * Imprime o certificado (o aluno pode escolher "Salvar como PDF"). Usa um iframe
 * invisível: só o certificado vai para a impressão, sem menus nem botões da
 * plataforma, e não depende de pop-ups liberados.
 */
export function printCertificate(data: CertificateData) {
  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.tabIndex = -1;
  Object.assign(iframe.style, {
    position: "fixed",
    right: "0",
    bottom: "0",
    width: "0",
    height: "0",
    border: "0",
    opacity: "0",
    pointerEvents: "none",
  });

  const previousTitle = document.title;
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.title = previousTitle;
    setTimeout(() => iframe.remove(), 500);
  };

  iframe.onload = async () => {
    const win = iframe.contentWindow;
    const doc = iframe.contentDocument;
    if (!win || !doc) return cleanup();
    await waitForAssets(doc);
    // O título vira o nome sugerido do arquivo ao salvar como PDF.
    document.title = certificateFileTitle(data);
    win.addEventListener("afterprint", cleanup, { once: true });
    win.focus();
    win.print();
    // Em navegadores com diálogo bloqueante, print() só retorna após fechá-lo.
    setTimeout(cleanup, 60_000);
  };

  iframe.srcdoc = buildCertificateHtml(data);
  document.body.appendChild(iframe);
}
