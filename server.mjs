import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

export async function createQuoteServer() {
  const page = await readFile(new URL('./index.html', import.meta.url));
  const quote = await readFile(new URL('./quote.mjs', import.meta.url));

  return createServer((request, response) => {
    if (request.method === 'GET') {
      if (request.url === '/') {
        response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(page);
        return;
      }
      if (request.url === '/quote.mjs') {
        response.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
        response.end(quote);
        return;
      }
    }
    response.writeHead(404).end();
  });
}

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 3000);
  const host = process.env.HOST ?? '127.0.0.1';
  const server = await createQuoteServer();
  server.listen(port, host, () => {
    console.log(`Quote app listening at http://${host}:${server.address().port}`);
  });
}
