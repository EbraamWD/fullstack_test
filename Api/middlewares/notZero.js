module.exports = () => (req, res, next) => {
    const { body } = req;
    for (const key in body) {
        if (body[key] === 0) {
            return next({ status: 400, message: `${key} cannot be zero` });
        }
    }
    next();
};