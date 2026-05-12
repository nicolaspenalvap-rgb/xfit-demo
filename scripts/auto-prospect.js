#!/usr/bin/env node
'use strict';

require('dotenv').config();

const readline       = require('readline');
const fs             = require('fs');
const path           = require('path');
const { spawn, execSync } = require('child_process');

const ROOT      = path.resolve(__dirname, '..');
const NO_DEPLOY = process.argv.includes('--local');

const SECTOR_QUERIES = {
  peluqueria:  'peluquería salón de belleza',
  gimnasio:    'gimnasio fitness crossfit',
  clinica:     'clínica médica centro de salud privado',
  academia:    'academia clases particulares idiomas',
  restaurante: 'restaurante bar cafetería',
  dojo:        'dojo artes marciales karate judo',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function slugify(text) {
  return text.toLowerCase().normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function ask(rl, q) { return new Promise(r => rl.question(q, r)); }
function sleep(ms)  { return new Promise(r => setTimeout(r, ms)); }

async function ensurePackages() {
  const needed = {
    '@googlemaps/google-maps-services-js': 'Google Places API',
    'exceljs': 'generación de Excel',
  };
  for (const [pkg, label] of Object.entries(needed)) {
    try { require.resolve(pkg); }
    catch {
      console.log(`  → Instalando ${pkg} (${label})...`);
      execSync(`npm install ${pkg} --no-save`, { cwd: ROOT, stdio: 'inherit' });
    }
  }
}

// ── Google Places ─────────────────────────────────────────────────────────────

async function searchPlaces(query, maxCount, apiKey) {
  const { Client } = require('@googlemaps/google-maps-services-js');
  const client = new Client({});
  const all    = [];
  let pageToken;

  do {
    const params = { query, key: apiKey, language: 'es' };
    if (pageToken) { params.pagetoken = pageToken; await sleep(2200); }

    const res = await client.textSearch({ params });
    all.push(...(res.data.results || []));
    pageToken = all.length < maxCount ? res.data.next_page_token : null;
  } while (pageToken && all.length < maxCount);

  return all.slice(0, maxCount);
}

async function getPlaceDetails(placeId, apiKey) {
  const { Client } = require('@googlemaps/google-maps-services-js');
  try {
    const res = await new Client({}).placeDetails({
      params: {
        place_id: placeId,
        fields:   ['formatted_phone_number', 'website', 'rating', 'name', 'formatted_address'],
        key:      apiKey,
        language: 'es',
      },
    });
    return res.data.result || {};
  } catch { return {}; }
}

async function extractEmailFromWebsite(website) {
  if (!website) return null;
  try {
    const ctrl  = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const res   = await fetch(website, {
      signal:  ctrl.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible)' },
    });
    clearTimeout(timer);
    if (!res.ok) return null;

    const html = await res.text();
    const ml   = html.match(/mailto:([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})/);
    if (ml) return ml[1];
    const em   = html.match(/\b([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})\b/);
    if (em && !/example|sentry|noreply|wix|pixel|wordpress|schema/i.test(em[1])) return em[1];
    return null;
  } catch { return null; }
}

// ── Demo generation ───────────────────────────────────────────────────────────

function generateDemoViaScript(nombre, sectorKey, ciudad, phone) {
  const slug    = slugify(nombre);
  const bizum   = (phone || '').replace(/\D/g, '').slice(0, 9) || '000000000';
  const demoDir = path.join(ROOT, 'demos', slug);

  if (fs.existsSync(demoDir)) {
    return Promise.resolve({ demoUrl: `https://${slug}-demo.vercel.app`, skipped: true });
  }

  return new Promise((resolve, reject) => {
    const env = { ...process.env };
    if (NO_DEPLOY) { env.GITHUB_TOKEN = ''; env.VERCEL_TOKEN = ''; }

    const child = spawn('node', ['scripts/generate-demo.js'], {
      cwd: ROOT, stdio: ['pipe', 'pipe', 'pipe'], env,
    });

    const TIMEOUT = NO_DEPLOY ? 60_000 : 5 * 60_000;
    const timer   = setTimeout(() => {
      child.kill('SIGTERM');
      reject(new Error('Timeout esperando generate-demo'));
    }, TIMEOUT);

    let   output = '';
    const sent   = { nombre: false, sector: false, ciudad: false, bizum: false };

    child.stdout.on('data', d => {
      output += d.toString();
      if (!sent.nombre && output.includes('📛')) { sent.nombre = true; child.stdin.write(nombre    + '\n'); }
      if (!sent.sector && output.includes('🏢')) { sent.sector = true; child.stdin.write(sectorKey + '\n'); }
      if (!sent.ciudad && output.includes('🏙')) { sent.ciudad = true; child.stdin.write(ciudad    + '\n'); }
      if (!sent.bizum  && output.includes('📱')) { sent.bizum  = true; child.stdin.write(bizum     + '\n'); }
    });

    child.on('close', code => {
      clearTimeout(timer);
      if (code !== 0) return reject(new Error(`generate-demo exit ${code}`));
      const deployMatch = output.match(/Deploy listo:\s*(https?:\/\/[^\s\n]+)/);
      const urlMatch    = output.match(/URL prevista:\s*(https?:\/\/[^\s\n]+)/);
      resolve({ demoUrl: deployMatch?.[1] || urlMatch?.[1] || `https://${slug}-demo.vercel.app` });
    });

    child.on('error', err => { clearTimeout(timer); reject(err); });
  });
}

// ── Excel ─────────────────────────────────────────────────────────────────────

async function generateExcel(results, outPath) {
  const ExcelJS = require('exceljs');
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Auto-Prospect';

  const ws = wb.addWorksheet('Prospección');
  ws.columns = [
    { header: 'Nombre',        key: 'name',      width: 30 },
    { header: 'Dirección',     key: 'address',   width: 40 },
    { header: 'Teléfono',      key: 'phone',     width: 16 },
    { header: 'Email',         key: 'email',     width: 35 },
    { header: 'Rating',        key: 'rating',    width: 8  },
    { header: 'Demo URL',      key: 'demoUrl',   width: 50 },
    { header: 'Email Enviado', key: 'enviado',   width: 14 },
    { header: 'Notas',         key: 'notas',     width: 30 },
  ];

  // Cabecera
  const hRow = ws.getRow(1);
  hRow.font      = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
  hRow.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFB23A48' } };
  hRow.alignment = { vertical: 'middle', horizontal: 'center' };
  hRow.height    = 22;

  results.forEach((r, i) => {
    const row = ws.addRow({
      name:    r.name,
      address: r.address || '',
      phone:   r.phone   || '',
      email:   r.email   || '',
      rating:  r.rating  || '',
      demoUrl: '',       // se rellena abajo como hyperlink
      enviado: '',       // columna manual
      notas:   '',       // columna manual
    });

    // Filas alternas
    row.fill = {
      type: 'pattern', pattern: 'solid',
      fgColor: { argb: i % 2 === 0 ? 'FFF8F8F8' : 'FFFFFFFF' },
    };

    // Demo URL como hyperlink clickable
    if (r.demoUrl) {
      row.getCell('demoUrl').value = { text: r.demoUrl, hyperlink: r.demoUrl };
      row.getCell('demoUrl').font  = { color: { argb: 'FF0070F3' }, underline: true };
    }

    // Email en verde si se encontró
    if (r.email) {
      row.getCell('email').font = { color: { argb: 'FF16A34A' } };
    }
  });

  ws.autoFilter = { from: 'A1', to: 'H1' };

  // Congelar fila de cabecera
  ws.views = [{ state: 'frozen', ySplit: 1 }];

  await wb.xlsx.writeFile(outPath);
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n🎯  Auto-Prospect — búsqueda y Excel\n');

  // Dependencias
  process.stdout.write('⚙️   Verificando dependencias...');
  await ensurePackages();
  console.log(' ✓');

  // Token obligatorio
  const googleKey = process.env.GOOGLE_MAPS_API_KEY;

  const ok = v => v ? '✓' : '○';
  console.log(`
  ${ok(googleKey)} GOOGLE_MAPS_API_KEY  ${googleKey ? '(encontrada)' : '→ console.cloud.google.com  [obligatoria]'}
`);

  if (!googleKey) {
    console.error('❌  GOOGLE_MAPS_API_KEY es obligatoria.');
    console.error('   Actívala en: https://console.cloud.google.com/apis/library/places-backend.googleapis.com');
    console.error('   Añade al .env:  GOOGLE_MAPS_API_KEY=tu_key');
    process.exit(1);
  }

  // Preguntas
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  const sectorKeys = Object.keys(SECTOR_QUERIES);
  console.log('Sectores: ' + sectorKeys.join(', ') + '\n');

  let sectorKey;
  while (!sectorKey) {
    const input = (await ask(rl, '🏢  Sector: ')).trim().toLowerCase();
    if (SECTOR_QUERIES[input]) sectorKey = input;
    else console.log('  ⚠  Elige: ' + sectorKeys.join(', '));
  }

  const ciudad    = (await ask(rl, '🏙️   Ciudad: ')).trim() || 'Madrid';
  const cantStr   = (await ask(rl, '🔢  Cantidad de negocios (20, max 50): ')).trim();
  const cantidad  = Math.min(Math.max(parseInt(cantStr) || 20, 1), 50);
  const demosResp = (await ask(rl, '🚀  ¿Generar demos automáticas? (s/n): ')).trim().toLowerCase();
  const genDemos  = ['s', 'si', 'sí'].includes(demosResp);
  rl.close();

  console.log(`\n  → ${cantidad} negocios · sector: ${sectorKey} · ciudad: ${ciudad}`);
  if (genDemos) console.log('  → Se generarán demos (requiere GITHUB_TOKEN + VERCEL_TOKEN en .env)');
  else          console.log('  → Solo Excel, sin demos (~30 seg)');
  console.log();

  // Buscar negocios
  const query = `${SECTOR_QUERIES[sectorKey]} en ${ciudad}`;
  console.log(`⚙️   Buscando: "${query}"...`);

  let rawPlaces;
  try {
    rawPlaces = await searchPlaces(query, cantidad, googleKey);
  } catch (err) {
    console.error(`\n❌  Google Places API falló: ${err.message}`);
    process.exit(1);
  }
  console.log(`  ✓ ${rawPlaces.length} negocios encontrados`);

  // Detalles + email scraping
  console.log('⚙️   Obteniendo detalles y buscando emails...');
  const businesses = [];
  for (const place of rawPlaces) {
    const details = await getPlaceDetails(place.place_id, googleKey);
    const website = details.website || null;
    const email   = await extractEmailFromWebsite(website);
    businesses.push({
      name:    details.name    || place.name,
      address: details.formatted_address || place.formatted_address || '',
      phone:   details.formatted_phone_number || null,
      website,
      email,
      rating:  details.rating || place.rating || null,
      demoUrl: null,
    });
    process.stdout.write('.');
    await sleep(250);
  }
  console.log(' ✓');

  const emailsEncontrados = businesses.filter(b => b.email).length;
  console.log(`  ✓ Emails encontrados: ${emailsEncontrados}/${businesses.length}`);

  // Guardar JSON raw
  const jsonPath = path.join(ROOT, 'negocios_encontrados.json');
  fs.writeFileSync(jsonPath, JSON.stringify(businesses, null, 2), 'utf8');

  // Generar demos (opcional)
  if (genDemos) {
    console.log(`\n⚙️   Generando ${businesses.length} demos...`);
    for (let i = 0; i < businesses.length; i++) {
      const biz = businesses[i];
      process.stdout.write(`  [${i + 1}/${businesses.length}] ${biz.name}...`);
      try {
        const { demoUrl, skipped } = await generateDemoViaScript(biz.name, sectorKey, ciudad, biz.phone);
        biz.demoUrl = demoUrl;
        console.log(`${skipped ? ' (ya existía)' : ' ✓'} ${demoUrl}`);
      } catch (err) {
        console.log(` ✗ ${err.message.split('\n')[0]}`);
      }
    }
  }

  // Generar Excel
  const fecha   = new Date().toISOString().slice(0, 10);
  const xlsPath = path.join(ROOT, `prospect_report_${fecha}.xlsx`);
  console.log('\n⚙️   Generando Excel...');
  await generateExcel(businesses, xlsPath);

  // Resumen final
  const demosOk = businesses.filter(b => b.demoUrl).length;
  console.log(`
${'═'.repeat(54)}
  ✓  ${businesses.length} negocios encontrados
  ✓  Emails encontrados: ${emailsEncontrados}/${businesses.length}
${genDemos ? `  ✓  Demos generadas:   ${demosOk}/${businesses.length}\n` : ''
}  ✓  Excel: ${path.basename(xlsPath)}
${'═'.repeat(54)}

  Abre el Excel, revisa los datos y manda los emails manualmente.
`);
}

main().catch(err => {
  console.error('\n❌ Error:', err.message);
  process.exit(1);
});
