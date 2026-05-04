const mongoose = require('mongoose');
const dbFields = require('../helpers/dbFields');
const mongooseHistory = require('../helpers/mongooseHistory');

const { Schema } = mongoose;

const schema = Schema(
    {
        user: {
            _id: false,
            id: {
                type: Schema.Types.ObjectId,
                ref: 'User',
                index: true
            },
            name: {
                type: String,
                trim: true
            }
        },
        company: {
            _id: false,
            id: {
                type: Schema.Types.ObjectId,
                ref: 'Company',
                index: true
            },
            name: {
                type: String,
                trim: true
            }
        },
        name: {
            type: String,
            required: true,
            maxlength: 255,
            trim: true
        },
        amount: {
            type: Number,
            required: true
        },
        date: {
            type: Date,
            required: true,
            index: true
        },
        description: {
            type: String,
            maxlength: 512,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

schema.plugin(dbFields, {
    fields: {
        public: ['_id', 'name', 'amount', 'date', 'description', 'user', 'company', 'createdAt'],
        listing: ['_id', 'name', 'amount', 'date', 'description', 'user', 'company', 'createdAt'],
        cp: ['_id', 'name', 'amount', 'date', 'description', 'user', 'company', 'updatedAt', 'createdAt']
    }
});

schema.plugin(
    mongooseHistory({
        mongoose,
        modelName: 'expenses_h',
        userCollection: 'User',
        accountCollection: 'Company',
        userFieldName: 'user',
        accountFieldName: 'company',
        noDiffSaveOnMethods: []
    })
);

module.exports = mongoose.models.Expense || mongoose.model('Expense', schema);