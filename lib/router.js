'use strict';
const todoHandler = require('./todo-handler');
const util = require('./handler-util');

function route(req, res) {
  const pathname = new URL(req.url, `http://${req.headers.host || 'localhost'}`).pathname;

  switch (pathname) {
    case '/':
      todoHandler.handle(req, res);
      break;
    case '/todos/toggle':
      todoHandler.handleToggle(req, res);
      break;
    case '/todos/delete':
      todoHandler.handleDelete(req, res);
      break;
    case '/logout':
      util.handleLogout(req, res);
      break;
    default:
      util.handleNotFound(req, res);
      break;
  }
}

module.exports = {
  route,
};