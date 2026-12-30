import { EDUCATION, EXPERIENCE, LANGUAGES, PROFILE, SERVICES } from '../data/portfolioData';

/**
 * Escapes characters for standard PDF Type1 Helvetica strings using WinAnsi / Latin-1 approximation.
 */
function sanitizePdfText(input: string): string {
  const normalized = input
    .replace(/—|–/g, '-')
    .replace(/·/g, '|')
    .replace(/•/g, '-')
    .replace(/á/g, 'a')
    .replace(/é/g, 'e')
    .replace(/í/g, 'i')
    .replace(/ó/g, 'o')
    .replace(/ú/g, 'u')
    .replace(/ñ/g, 'n')
    .replace(/Á/g, 'A')
    .replace(/É/g, 'E')
    .replace(/Í/g, 'I')
    .replace(/Ó/g, 'O')
    .replace(/Ú/g, 'U')
    .replace(/Ñ/g, 'N')
    .replace(/[^\x20-\x7E]/g, '');

  return normalized.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates and downloads a real standards-compliant single-page PDF CV without external dependencies.
 */
export function downloadCvPdf(): void {
  const commands: string[] = [];
  let y = 786;

  const drawText = (
    text: string,
    x: number,
    posY: number,
    size: number,
    font: 'F1' | 'F2' = 'F1',
    rgb: [number, number, number] = [0.08, 0.08, 0.08]
  ) => {
    commands.push(
      `BT /${font} ${size} Tf ${rgb[0]} ${rgb[1]} ${rgb[2]} rg 1 0 0 1 ${x} ${posY} Tm (${sanitizePdfText(text)}) Tj ET`
    );
  };

  const drawRule = (posY: number, rgb: [number, number, number] = [0.85, 0.85, 0.84]) => {
    commands.push(
      `q ${rgb[0]} ${rgb[1]} ${rgb[2]} RG 0.7 w 48 ${posY} m 547 ${posY} l S Q`
    );
  };

  // Top accent bar (#7C3AED violet)
  commands.push('q 0.486 0.227 0.929 rg 0 834 595 8 re f Q');

  // Header
  drawText(PROFILE.name, 48, y, 22, 'F2', [0.08, 0.08, 0.08]);
  y -= 18;
  drawText(`${PROFILE.role} - ${PROFILE.specialty}`, 48, y, 10.5, 'F1', [0.486, 0.227, 0.929]);
  y -= 15;
  drawText(
    `${PROFILE.location} | ${PROFILE.email} | ${PROFILE.phonePrimary}`,
    48,
    y,
    8.5,
    'F1',
    [0.34, 0.34, 0.36]
  );
  y -= 12;
  drawText(
    `LinkedIn: ${PROFILE.linkedinLabel} | GitHub: ${PROFILE.githubLabel}`,
    48,
    y,
    8,
    'F1',
    [0.34, 0.34, 0.36]
  );
  y -= 14;
  drawRule(y, [0.1, 0.1, 0.1]);
  y -= 20;

  // Profile summary
  drawText('PERFIL PROFESIONAL', 48, y, 9, 'F2', [0.486, 0.227, 0.929]);
  y -= 14;
  for (const line of wrapText(`${PROFILE.aboutLead} ${PROFILE.aboutBody}`, 96)) {
    drawText(line, 48, y, 9, 'F1', [0.18, 0.18, 0.2]);
    y -= 12;
  }
  drawText(PROFILE.availability, 48, y, 8.5, 'F2', [0.28, 0.28, 0.3]);
  y -= 18;
  drawRule(y);
  y -= 18;

  // Experience
  drawText('EXPERIENCIA PROFESIONAL', 48, y, 9, 'F2', [0.486, 0.227, 0.929]);
  y -= 16;

  for (const exp of EXPERIENCE) {
    drawText(`${exp.role} - ${exp.company}`, 48, y, 9.5, 'F2', [0.08, 0.08, 0.08]);
    drawText(`${exp.location} | ${exp.period}`, 405, y, 8, 'F1', [0.4, 0.4, 0.42]);
    y -= 12;
    for (const line of wrapText(exp.summary, 98)) {
      drawText(line, 48, y, 8.5, 'F1', [0.24, 0.24, 0.26]);
      y -= 11;
    }
    drawText(`Resultados: ${exp.highlights.join(' | ')}`, 48, y, 8, 'F2', [0.35, 0.35, 0.38]);
    y -= 17;
  }

  drawRule(y);
  y -= 18;

  // Services / Capabilities
  drawText('ESPECIALIDADES Y SERVICIOS', 48, y, 9, 'F2', [0.486, 0.227, 0.929]);
  y -= 14;
  for (const svc of SERVICES) {
    drawText(`${svc.number}. ${svc.title}: ${svc.tools}`, 48, y, 8.5, 'F1', [0.16, 0.16, 0.18]);
    y -= 12;
  }
  y -= 8;
  drawRule(y);
  y -= 18;

  // Education & Languages side by side
  drawText('EDUCACION', 48, y, 9, 'F2', [0.486, 0.227, 0.929]);
  drawText('IDIOMAS', 340, y, 9, 'F2', [0.486, 0.227, 0.929]);
  y -= 15;

  let eduY = y;
  for (const edu of EDUCATION) {
    drawText(`${edu.degree} (${edu.yearOrStatus})`, 48, eduY, 9.5, 'F2', [0.08, 0.08, 0.08]);
    eduY -= 11;
    drawText(edu.institution, 48, eduY, 8.5, 'F1', [0.3, 0.3, 0.32]);
    eduY -= 11;
    for (const line of wrapText(edu.description, 48)) {
      drawText(line, 48, eduY, 8, 'F1', [0.38, 0.38, 0.4]);
      eduY -= 10;
    }
    eduY -= 8;
  }

  let langY = y;
  for (const lang of LANGUAGES) {
    drawText(`${lang.language}: ${lang.level}`, 340, langY, 9.5, 'F2', [0.08, 0.08, 0.08]);
    langY -= 11;
    for (const line of wrapText(lang.detail, 36)) {
      drawText(line, 340, langY, 8, 'F1', [0.38, 0.38, 0.4]);
      langY -= 10;
    }
    langY -= 10;
  }

  // Footer
  drawRule(46);
  drawText(
    'CV generado desde el portafolio oficial de Marlon Pimienta Espana - 2026',
    48,
    32,
    7.5,
    'F1',
    [0.45, 0.45, 0.48]
  );

  const streamContent = commands.join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /MediaBox [0 0 595 842] /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'CV_Marlon_Pimienta_Espana.pdf';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
