'use strict';
const pug = require('pug');
const path = require('node:path');

function handleLogout(req, res) {
  res.writeHead(401, {
    'Content-Type': 'text/html; charset=utf-8',
  });
  res.end(pug.renderFile(path.join(__dirname, '..', 'views', 'logout.pug')));
}

function handleNotFound(req, res) {
  res.writeHead(404, {
    'Content-Type': 'text/html; charset=utf-8',
  });
  res.end(
    '<!DOCTYPE html><html lang="ja"><body><h1>404 Not Found</h1><p>ページが見つかりません。</p><a href="/">トップへ戻る</a></body></html>'
  );
}

function handleBadRequest(req, res, message = '未対応のリクエストです') {
  res.writeHead(400, {
    'Content-Type': 'text/plain; charset=utf-8',
  });
  res.end(message);
}

function handleServerError(req, res, err) {
  console.error('Internal Server Error:', err);
  if (!res.headersSent) {
    res.writeHead(500, {
      'Content-Type': 'text/plain; charset=utf-8',
    });
  }
  res.end('サーバーでエラーが発生しました。');
}

function redirectToTop(res) {
  res.writeHead(303, {
    Location: '/',
  });
  res.end();
}

module.exports = {
  handleLogout,
  handleNotFound,
  handleBadRequest,
  handleServerError,
  redirectToTop,
};