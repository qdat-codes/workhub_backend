import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
    NODE_ENV: Joi.string().valid('development', 'staging', 'production', 'test').default('development'),

    APP_NAME: Joi.string().default('WORK_HUB'),

    PORT: Joi.number().port().default(3000),

    API_PREFIX: Joi.string().default('api'),

    API_VERSION: Joi.string().default('1'),

    CORS_ORIGIN: Joi.string().uri().required(),

    OPENAI_API_KEY: Joi.string().required(),

    MONGODB_URI: Joi.string().pattern(/^mongodb(\+srv)?:\/\/.+/).required(),

    JWT_ACCESS_SECRET: Joi.string().min(32).required(),

    JWT_ACCESS_EXPIRES_IN: Joi.number().integer().positive().default(900),

    JWT_REFRESH_SECRET: Joi.string().min(32).invalid(Joi.ref('JWT_ACCESS_SECRET')).required(),

    JWT_REFRESH_EXPIRES_IN: Joi.number().integer().greater(Joi.ref('JWT_ACCESS_EXPIRES_IN')).default(604800),

    JWT_ISSUER: Joi.string().default('workhub-api'),

    JWT_AUDIENCE: Joi.string().default('workhub-client'),
})
