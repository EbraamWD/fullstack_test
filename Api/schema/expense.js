const commonProps = {
  name: { type: 'string', minLength: 1, maxLength: 255, isNotEmpty: true },
  amount: { type: 'number' },
  date: { type: 'string', format: 'date-time' },
  description: { type: 'string', maxLength: 512 }
};

module.exports = {
  createExpense: {
    $id: 'createExpense',
    type: 'object',
    properties: {
      ...commonProps,
      company: { $ref: 'objectId' }
    },
    additionalProperties: false,
    required: ['name', 'amount', 'date', 'company']
  },
  updateExpense: {
    $id: 'updateExpense',
    type: 'object',
    properties: commonProps,
    additionalProperties: false,
    required: ['name', 'amount', 'date']
  }
};
