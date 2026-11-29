'use strict';
const http = require('node:http');
const path = require('node:path');
const auth = require('http-auth');
const router = require('./lib/router');

const basic = auth.basic({
  realm: 'Enter username and password.',
  file: path.join(__dirname, '.htpasswd'),
});

const server = http.createServer(
  basic.check((req, res) => {
    router.route(req, res);
  })
)
  .on('error', (e) => {
    console.error('Server Error:', e);
  })
  .on('clientError', (e, socket) => {
    console.error('Client Error:', e);
    if (socket.writable) {
      socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
    }
  });

const port = process.env.PORT || 8000;
server.listen(port, () => {
  console.info(`Listening on ${port}`);
});