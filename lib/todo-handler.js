'use strict';
const pug = require('pug');
const path = require('node:path');
const { PrismaClient } = require('@prisma/client');
const util = require('./handler-util');
const prisma = new PrismaClient();
const INDEX_PUG = path.join(__dirname, '..', 'views', 'index.pug');

function parseFormBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e6) {
        req.destroy();
        reject(new Error('Payload Too Large'));
      }
    });
    req.on('end', () => resolve(new URLSearchParams(body)));
    req.on('error', (err) => reject(err));
  });
}

async function handle(req, res) {
  switch (req.method) {
    case 'GET':
      try {
        const todos = await prisma.todo.findMany({
          where: { username: req.user },
          orderBy: { createdAt: 'desc' },
        });
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
        });
        res.end(
          pug.renderFile(INDEX_PUG, {
            username: req.user,
            todos,
          })
        );
      } catch (err) {
        util.handleServerError(req, res, err);
      }
      break;

    case 'POST':
      try {
        const params = await parseFormBody(req);
        const title = (params.get('title') || '').trim();

        if (!title) {
          util.handleBadRequest(req, res, 'タスク名を入力してください');
          return;
        }

        await prisma.todo.create({
          data: {
            title,
            username: req.user,
          },
        });
        util.redirectToTop(res);
      } catch (err) {
        util.handleServerError(req, res, err);
      }
      break;

    default:
      util.handleBadRequest(req, res);
      break;
  }
}

async function handleToggle(req, res) {
  switch (req.method) {
    case 'POST':
      try {
        const params = await parseFormBody(req);
        const id = parseInt(params.get('id'), 10);

        if (!Number.isInteger(id) || id <= 0) {
          util.handleBadRequest(req, res, '不正なIDです');
          return;
        }

        const todo = await prisma.todo.findFirst({
          where: { id, username: req.user },
        });

        if (!todo) {
          util.handleNotFound(req, res);
          return;
        }

        await prisma.todo.update({
          where: { id },
          data: { isCompleted: !todo.isCompleted },
        });
        util.redirectToTop(res);
      } catch (err) {
        util.handleServerError(req, res, err);
      }
      break;

    default:
      util.handleBadRequest(req, res);
      break;
  }
}

async function handleDelete(req, res) {
  switch (req.method) {
    case 'POST':
      try {
        const params = await parseFormBody(req);
        const id = parseInt(params.get('id'), 10);

        if (!Number.isInteger(id) || id <= 0) {
          util.handleBadRequest(req, res, '不正なIDです');
          return;
        }

        const deleted = await prisma.todo.deleteMany({
          where: { id, username: req.user },
        });

        if (deleted.count === 0) {
          util.handleNotFound(req, res);
          return;
        }

        util.redirectToTop(res);
      } catch (err) {
        util.handleServerError(req, res, err);
      }
      break;

    default:
      util.handleBadRequest(req, res);
      break;
  }
}

module.exports = {
  handle,
  handleToggle,
  handleDelete,
};