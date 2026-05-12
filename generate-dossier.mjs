import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  PageBreak,
  Table,
  TableRow,
  TableCell,
  WidthType,
  ShadingType,
  BorderStyle,
  VerticalAlign,
  convertInchesToTwip,
} from 'docx';
import { writeFileSync } from 'fs';

const CM = (cm) => convertInchesToTwip(cm / 2.54);

// Colores
const ROJO = 'B23A48';
const GRIS_CLARO = 'E8E8E8';
const GRIS_BORDE = 'AAAAAA';
const AMARILLO = 'FCD34D';
const BLANCO = 'FFFFFF';

function titulo(texto) {
  return new Paragraph({
    children: [
      new TextRun({
        text: texto,
        size: 52,
        bold: true,
        color: ROJO,
      }),
    ],
    spacing: { before: 200, after: 400 },
  });
}

function cuerpo(lineas) {
  return lineas.map((linea) =>
    new Paragraph({
      children: [
        new TextRun({
          text: linea,
          size: 30,
          color: '222222',
        }),
      ],
      spacing: { before: 80, after: 80 },
    })
  );
}

function placeholder(textoPlaceholder) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        height: { value: CM(15), rule: 'exact' },
        children: [
          new TableCell({
            verticalAlign: VerticalAlign.CENTER,
            shading: { fill: GRIS_CLARO, type: ShadingType.CLEAR },
            borders: {
              top: { style: BorderStyle.DASHED, size: 6, color: GRIS_BORDE },
              bottom: { style: BorderStyle.DASHED, size: 6, color: GRIS_BORDE },
              left: { style: BorderStyle.DASHED, size: 6, color: GRIS_BORDE },
              right: { style: BorderStyle.DASHED, size: 6, color: GRIS_BORDE },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: textoPlaceholder,
                    size: 28,
                    color: '888888',
                    italics: true,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function salto() {
  return new Paragraph({ children: [new PageBreak()] });
}

function espacioSmall() {
  return new Paragraph({ spacing: { before: 200, after: 200 }, children: [] });
}

// ─── DOCUMENTO ───────────────────────────────────────────────────────────────

const doc = new Document({
  styles: {
    default: {
      document: {
        run: {
          font: 'Calibri',
        },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          margin: {
            top: CM(2),
            bottom: CM(2),
            left: CM(2.5),
            right: CM(2.5),
          },
        },
      },
      children: [

        // ── PORTADA ──────────────────────────────────────────────────────────
        new Paragraph({ spacing: { before: CM(4), after: 0 }, children: [] }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: 'Karate Lagos',
              size: 80,
              bold: true,
              color: ROJO,
            }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: 'Panel de Gestión',
              size: 60,
              bold: true,
              color: '333333',
            }),
          ],
          spacing: { before: 200, after: 600 },
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: 'Demo funcional · Mayo 2026',
              size: 36,
              color: '666666',
              italics: true,
            }),
          ],
          spacing: { before: 0, after: 600 },
        }),

        salto(),

        // ── PÁGINA 1: COBROS ─────────────────────────────────────────────────
        titulo('1. Panel de Cobros — Todo a la vista'),
        placeholder('[ Captura de pantalla — Panel de Cobros ]'),
        espacioSmall(),
        ...cuerpo([
          'En una sola pantalla ves:',
          '',
          '  •  Cuánto dinero has cobrado este mes',
          '  •  Cuánto te queda por cobrar',
          '  •  Quién ha pagado y quién no',
          '  •  Botón verde para marcar como pagado cuando te pagan',
        ]),

        salto(),

        // ── PÁGINA 2: WHATSAPP ───────────────────────────────────────────────
        titulo('2. Avisos Automáticos por WhatsApp'),
        placeholder('[ Captura de pantalla — Modal de WhatsApp ]'),
        espacioSmall(),
        ...cuerpo([
          'El sistema manda mensajes automáticos a las familias que no han pagado.',
          '',
          'Tú solo pulsas un botón y se envían todos los avisos.',
          'El mensaje lo personalizas tú desde la app.',
        ]),

        salto(),

        // ── PÁGINA 3: ALTA DE ALUMNOS ────────────────────────────────────────
        titulo('3. Dar de Alta Alumnos'),
        placeholder('[ Captura de pantalla — Formulario de alta ]'),
        espacioSmall(),
        ...cuerpo([
          'Rellenas el formulario desde el móvil:',
          '',
          '  •  Nombre y apellidos',
          '  •  Fecha de nacimiento',
          '  •  Cinturón actual',
          '  •  Cuota mensual',
          '  •  Datos del tutor (si es menor)',
          '',
          'Todo se guarda automáticamente.',
        ]),

        salto(),

        // ── PÁGINA 4: ASISTENCIAS ────────────────────────────────────────────
        titulo('4. Pasar Lista en Cada Clase'),
        placeholder('[ Captura de pantalla — Control de asistencias ]'),
        espacioSmall(),
        ...cuerpo([
          'Antes de cada clase pasas lista desde el móvil.',
          '',
          'Seleccionas la fecha, marcas quién ha venido y listo.',
          'Así sabes quién viene de verdad y quién no.',
        ]),

        salto(),

        // ── PÁGINA 5: CONFIGURACIÓN ──────────────────────────────────────────
        titulo('5. Personalizar el Mensaje'),
        placeholder('[ Captura de pantalla — Pantalla de configuración ]'),
        espacioSmall(),
        ...cuerpo([
          'Cambias el mensaje de WhatsApp a tu gusto.',
          'Pones tu número de Bizum.',
          'Guardas y ya está listo para usar.',
        ]),

        salto(),

        // ── ÚLTIMA PÁGINA: PRÓXIMOS PASOS ────────────────────────────────────
        new Paragraph({ spacing: { before: CM(3), after: 0 }, children: [] }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: 'Próximos pasos',
              size: 64,
              bold: true,
              color: ROJO,
            }),
          ],
          spacing: { before: 0, after: 600 },
        }),
        ...([
          'Esta demo funciona con datos de prueba.',
          '',
          'Si te gusta, en 2-3 semanas tienes la versión completa',
          'con tus alumnos reales funcionando.',
        ].map((linea) =>
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: linea,
                size: 34,
                color: '333333',
              }),
            ],
            spacing: { before: 120, after: 120 },
          })
        )),
      ],
    },
  ],
});

const buffer = await Packer.toBuffer(doc);
writeFileSync('C:/Users/nicoo/desktop/dossier_demo_karate_lagos.docx', buffer);
console.log('Documento creado: dossier_demo_karate_lagos.docx');
