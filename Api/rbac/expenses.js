const Expense = require('../models/expenses');
const { intersection } = require('../helpers/utils');

const expenseRbac = async (caller, resourceId, { authorizedRoles = [] }) => {
  const expense = await Expense.findById(resourceId, {});
  if (!expense) return null;

  const { id: callerId, company, roles: globalRoles = [] } = caller;
  const companyRoles = company?.roles || [];
  const roles = Array.from(new Set([...companyRoles, ...globalRoles]));

  if (roles.includes('superuser')) return expense;

  const sameCompany = company?.id?.toString() === expense?.company?.id?.toString();
  const isOwner = callerId?.toString() === expense?.user?.id?.toString();

  if (sameCompany && intersection(authorizedRoles, roles).length) return expense;
  if (sameCompany && isOwner) return expense;

  return false;
};

module.exports.canGetExpenses = (caller, resourceId) => expenseRbac(caller, resourceId, { authorizedRoles: ['admin'] });

module.exports.canUpdateExpenses = (caller, resourceId) =>
  expenseRbac(caller, resourceId, { authorizedRoles: ['admin'] });

module.exports.canDeleteExpenses = (caller, resourceId) =>
  expenseRbac(caller, resourceId, { authorizedRoles: ['admin'] });
