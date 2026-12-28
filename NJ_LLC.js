'use strict';
const fs = require('node:fs');
const { withBrowser, promptSession, checkHost } = require('./browser');
const HOSTS = ['njportal.com', 'www.njportal.com'];
const START = 'https://www.njportal.com/DOR/BusinessFormation/CompanyInformation/BusinessName';

// Only data-entry fields are supported. Navigation, attestation and payment remain manual.
const STAGES = {
  company: [
    ['#BusinessName', 'businessName'],
    ['#BusinessPurpose', 'businessPurpose'],
    ['#BusinessAddressLine1', 'address'],
    ['#City', 'city'],
    ['#Zip', 'zip']
  ],
  agent: [
    ['#RegisteredAgentName', 'agentName'],
    ['#RegisteredAgentEmail', 'agentEmail'],
    ['#OfficeAddress1', 'officeAddress'],
    ['#OfficeCity', 'officeCity'],
    ['#OfficeZip', 'officeZip']
  ],
  member: [
    ['#Name', 'memberName'],
    ['#StreetAddress1', 'memberAddress'],
    ['#City', 'memberCity'],
    ['#Zip', 'memberZip']
  ],
  contact: [
    ['#FirstName', 'firstName'],
    ['#LastName', 'lastName'],
    ['#PhoneNumber', 'phone']
  ]
};

function validateConfig(config) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    throw new Error('La configuración debe ser un objeto JSON.');
  }
  for (const [, key] of Object.values(STAGES).flat()) {
    if (config[key] !== undefined && (typeof config[key] !== 'string' || !config[key].trim())) {
      throw new Error('Valor inválido: ' + key);
    }
  }
  return config;
}

async function fillStage(page, stage, config) {
  if (!Object.hasOwn(STAGES, stage)) throw new Error('Etapa desconocida.');
  const fields = STAGES[stage].filter(([, key]) => config[key] !== undefined);
  if (!fields.length) throw new Error('No hay campos configurados para esta etapa.');
  await checkHost(page, HOSTS);
  // Check all selectors before changing any field.
  for (const [selector] of fields) await page.waitForSelector(selector, { visible: true });
  for (const [selector, key] of fields) {
    await checkHost(page, HOSTS);
    await page.click(selector, { clickCount: 3 });
    await page.keyboard.press('Backspace');
    await page.type(selector, config[key]);
  }
}

async function main() {
  const index = process.argv.indexOf('--config');
  if (index < 0 || !process.argv[index + 1]) throw new Error('Uso: node NJ_LLC.js --config datos.json [--apply]');
  const config = validateConfig(JSON.parse(fs.readFileSync(process.argv[index + 1], 'utf8')));
  if (!process.argv.includes('--apply')) {
    console.log('Configuración válida. Usa --apply para abrir el navegador asistido.');
    return;
  }
  const rl = promptSession();
  try {
    await withBrowser(async page => {
      await page.goto(START, { waitUntil: 'domcontentloaded' });
      console.log('Completa la navegación manualmente. Etapas: ' + Object.keys(STAGES).join(', ') + '. Escribe salir para terminar.');
      while (true) {
        const stage = (await rl.question('Abre la sección correspondiente e indica la etapa: ')).trim().toLowerCase();
        if (stage === 'salir') break;
        try {
          await fillStage(page, stage, config);
          console.log('Campos completados. Revisa los datos antes de continuar manualmente.');
        } catch {
          console.error('No se pudo completar la etapa. Comprueba la página y sus campos antes de reintentar.');
        }
      }
    });
  } finally {
    rl.close();
  }
}

if (require.main === module) {
  main().catch(error => { console.error('No se pudo iniciar. Revisa la configuración y la terminal.'); process.exitCode = 1; });
}
module.exports = { validateConfig, fillStage, STAGES };
