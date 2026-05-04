const express = require('express');
const controller = require('../controllers/expenses');
const { isAuth } = require('../middlewares/isAuth');
const rbac = require('../middlewares/rbac');
const { validator } = require('../middlewares/validator');

const router = express.Router();

router
  .route('/')
  .get(isAuth, rbac('expenses', 'read:any'), controller.get)
  .post(validator({ body: 'createExpense' }), isAuth, rbac('expenses', 'create'), controller.create);

router
  .route('/:id')
  .get(validator({ params: 'id' }), isAuth, rbac('expenses', 'read'), controller.getById)
  .patch(validator({ body: 'updateExpense', params: 'id' }), isAuth, rbac('expenses', 'update'), controller.update)
  .delete(validator({ params: 'id' }), isAuth, rbac('expenses', 'delete'), controller.delete);

module.exports = router;