const Expenses = require('../models/expenses');
const { SendData, ServerError, NotFound, Unauthorized } = require('../helpers/response');
const { canGetExpenses, canDeleteExpenses, canUpdateExpenses } = require('../rbac/expenses');
const getter = require('../helpers/getter');
const { canGetCompany } = require('../rbac/companies');

const expensesQuery = ({ filter }) => {
  const query = {};

  if (filter) {
    query.name = new RegExp(filter, 'i');
  }

  return query;
};

module.exports.get = async (req, res, next) => {
  try {
    const query = expensesQuery(req.query);
    const data = await getter(Expenses, query, req, res);

    return next(SendData(data));
  } catch (err) {
    return next(ServerError(err));
  }
};

exports.getById = async ({ params: { id } }, { locals: { user } }, next) => {
  try {
    const targetExpenses = await canGetExpenses(user, id);
    if (targetExpenses === null) return next(NotFound());
    if (!targetExpenses) return next(Unauthorized());

    return next(SendData(targetExpenses.response()));
  } catch (err) {
    return next(ServerError(err));
  }
};

exports.update = async ({ params: { id }, body }, { locals: { user } }, next) => {
  try {
    const targetExpenses = await canUpdateExpenses(user, id);
    if (targetExpenses === null) return next(NotFound());
    if (!targetExpenses) return next(Unauthorized());

    const { company: _company, user: _user, ...safeBody } = body;
    const data = Object.assign(targetExpenses, safeBody);

    data.__history = {
      event: 'update',
      method: 'patch',
      user: user.id,
      company: user.company.id
    };

    await data.save();

    return next(SendData(targetExpenses.response()));
  } catch (err) {
    return next(ServerError(err));
  }
};

module.exports.delete = async ({ params: { id } }, { locals: { user } }, next) => {
  try {
    const targetExpenses = await canDeleteExpenses(user, id);
    if (targetExpenses === null) return next(NotFound());
    if (!targetExpenses) return next(Unauthorized());

    await targetExpenses.deleteOne();

    return next(SendData({ message: 'Deleted successfully' }));
  } catch (err) {
    return next(ServerError(err));
  }
};

exports.create = async ({ body }, { locals: { user } }, next) => {
  try {
    const targetCompany = await canGetCompany(user, body.company);
    if (targetCompany === null) return next(NotFound());
    if (!targetCompany) return next(Unauthorized());

    const data = new Expenses({
      ...body,
      user: {
        id: user.id,
        name: user.fullname
      },
      company: {
        id: targetCompany.id,
        name: targetCompany.name
      }
    });

    data.__history = {
      event: 'create',
      method: 'post',
      user: user.id,
      company: user.company.id
    };

    await data.save();

    return next(SendData(data.response()));
  } catch (err) {
    return next(ServerError(err));
  }
};