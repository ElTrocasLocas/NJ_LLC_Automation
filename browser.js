'use strict';
const readline = require('node:readline/promises');

async function withBrowser(task) {
  const puppeteer = require('puppeteer');
  const browser = await puppeteer.launch({ headless: false });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(15000);
    return await task(page);
  } finally {
    await browser.close();
  }
}

function promptSession() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error('Se requiere una terminal interactiva.');
  }
  return readline.createInterface({ input: process.stdin, output: process.stdout });
}

function allowedUrl(value, hosts) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password ||
      !hosts.includes(url.hostname.toLowerCase()) || url.port) {
    throw new Error('URL HTTPS fuera de los dominios permitidos.');
  }
  return url;
}

async function checkHost(page, hosts) {
  allowedUrl(page.url(), hosts);
}

module.exports = { withBrowser, promptSession, allowedUrl, checkHost };
