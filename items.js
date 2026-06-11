'use strict';

const express = require('express');
const { parseId, parseText } = require('../validation');

function createItemsRouter(db) {
  const router = express.Router();

  // GET /getAllItems — returns all rows as a JSON array.
  router.get('/getAllItems', async (req, res, next) => {
    try {
      const [rows] = await db.execute(
        'SELECT id, name, `desc` FROM Items ORDER BY id ASC'
      );
      res.json(rows);
    } catch (error) {
      next(error);
    }
  });

  // POST /addItem?name=TEXT&desc=TEXT2
  router.post('/addItem', async (req, res, next) => {
    const name = parseText(req.query.name, 255);
    const description = parseText(req.query.desc);

    if (name === null || description === null) {
      return res.json(null);
    }

    try {
      const [result] = await db.execute(
        'INSERT INTO Items (name, `desc`) VALUES (?, ?)',
        [name, description]
      );

      return res.json({
        id: result.insertId,
        name,
        desc: description
      });
    } catch (error) {
      return next(error);
    }
  });

  // POST /deleteItem?id=number
  router.post('/deleteItem', async (req, res, next) => {
    const id = parseId(req.query.id);

    if (id === null) {
      return res.json(null);
    }

    try {
      const [rows] = await db.execute(
        'SELECT id, name, `desc` FROM Items WHERE id = ?',
        [id]
      );

      if (rows.length === 0) {
        return res.json({});
      }

      await db.execute('DELETE FROM Items WHERE id = ?', [id]);
      return res.json(rows[0]);
    } catch (error) {
      return next(error);
    }
  });

  // POST /updateItem?id=number&name=TEXT&desc=TEXT2
  router.post('/updateItem', async (req, res, next) => {
    const id = parseId(req.query.id);
    const name = parseText(req.query.name, 255);
    const description = parseText(req.query.desc);

    if (id === null || name === null || description === null) {
      return res.json(null);
    }

    try {
      const [result] = await db.execute(
        'UPDATE Items SET name = ?, `desc` = ? WHERE id = ?',
        [name, description, id]
      );

      if (result.affectedRows === 0) {
        return res.json({});
      }

      const [rows] = await db.execute(
        'SELECT id, name, `desc` FROM Items WHERE id = ?',
        [id]
      );

      return res.json(rows[0] || {});
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

module.exports = createItemsRouter;
