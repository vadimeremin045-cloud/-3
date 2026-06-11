'use strict';

const express = require('express');
const createItemsRouter = require('./routes/items');

function createApp(db) {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  app.get('/', (req, res) => {
    res.json({
      message: 'ChatBotTests API is running',
      routes: [
        'GET /getAllItems',
        'POST /addItem?name=TEXT&desc=TEXT2',
        'POST /deleteItem?id=number',
        'POST /updateItem?id=number&name=TEXT&desc=TEXT2'
      ]
    });
  });

  app.use(createItemsRouter(db));

  app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).json({ error: 'Database or server error' });
  });

  return app;
}

module.exports = createApp;
