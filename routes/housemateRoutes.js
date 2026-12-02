
const express = require('express');
const router = express.Router();

const HousemateController = require('../controllers/housemateController');

// READ
router.get('/', HousemateController.index);

// CREATE
router.get('/new', HousemateController.createForm);
router.post('/', HousemateController.store);

// UPDATE
router.get('/:id/edit', HousemateController.editForm);
router.post('/:id/update', HousemateController.update);

// DELETE
router.post('/:id/delete', HousemateController.destroy);

module.exports = router;
