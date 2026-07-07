/**
 * @file Arranque limpio para demostraciones del POC.
 * @author Orliany Quezada
 */
const { spawnSync } = require('node:child_process');
const http = require('node:http');

const services = [
  { name: 'bk-beessync-subs', url: 'http://localhost:3001/health' },
  { name: 'bk-beefood', url: 'http://localhost:3002/health' },
  { name: 'get-url-apps', url: 'http://localhost:3003/health' },
  { name: 'notifications', url: 'http://localhost:3004/health' },
];

function run(command, args, options = {}) {
  return spawnSync(command, args, {
    encoding: 'utf8',
    ...options,
  });
}

function requestHealth(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve(res.statusCode >= 200 && res.statusCode < 300);
    });

    req.on('error', () => resolve(false));
    req.setTimeout(1500, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function waitForService(service, retries = 40) {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    if (await requestHealth(service.url)) {
      return true;
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }
  return false;
}

async function main() {
  console.log('Levantando arquitectura Beessync...');
  console.log('Construyendo imagenes y ejecutando contenedores en segundo plano.');

  const up = run('docker', ['compose', 'up', '-d', '--build'], { stdio: 'pipe' });
  if (up.status !== 0) {
    console.error('No se pudo levantar la arquitectura.');
    console.error(up.stderr || up.stdout);
    process.exit(up.status || 1);
  }

  console.log('Esperando servicios...');
  const rows = [];
  for (const service of services) {
    const ok = await waitForService(service);
    rows.push({ Servicio: service.name, Estado: ok ? 'OK' : 'NO DISPONIBLE', URL: service.url });
  }

  console.table(rows);

  const failed = rows.filter((row) => row.Estado !== 'OK');
  if (failed.length > 0) {
    console.error('Uno o mas servicios no respondieron correctamente.');
    console.error('Ejecuta docker compose logs <servicio> para ver el detalle.');
    process.exit(1);
  }

  console.log('Arquitectura lista para demostracion.');
  console.log('Apollo Beefood: http://localhost:3002/graphql');
  console.log('Postman REST Subs: http://localhost:3001');
}

main().catch((error) => {
  console.error('No se pudo completar el arranque limpio.');
  console.error(error);
  process.exit(1);
});
