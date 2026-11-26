const Joi = require('joi');


function validateBody() {
    const createPostSchema = Joi.object({
        title: Joi.string().required(),
        content: Joi.string().optional(),
        published: Joi.boolean().optional(),
        authorId: Joi.number().integer().required(),
        tags: Joi.array().items(Joi.string()).optional().default([])
    })

    return (req, res, next) => {
        const { error } = createPostSchema.validate(req.body, { abortEarly: false });

        if (error) {
            const messages = error.details.map(d => d.message);
            return res.status(400).json({ error: messages });
        }

        next();
    };
}

module.exports = { validateBody };