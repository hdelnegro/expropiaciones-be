"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
var zod_1 = require("zod");
var bad_request_error_1 = require("./routes/_errors/bad-request-error");
var unauthorized_error_1 = require("./routes/_errors/unauthorized-error");
var forbidden_error_1 = require("./routes/_errors/forbidden-error");
var errorHandler = function (error, request, reply) {
    var _a;
    // Handle Fastify validation errors
    if (error.code === 'FST_ERR_VALIDATION') {
        var validationErrors = ((_a = error.validation) === null || _a === void 0 ? void 0 : _a.map(function (err) {
            var _a, _b, _c;
            return ({
                field: ((_a = err.instancePath) === null || _a === void 0 ? void 0 : _a.replace('/', '')) || 'unknown',
                message: err.message,
                received: (_b = err.params) === null || _b === void 0 ? void 0 : _b.received,
                expected: (_c = err.params) === null || _c === void 0 ? void 0 : _c.expected
            });
        })) || [];
        return reply.status(400).send({
            success: false,
            message: 'Validation error',
            errors: validationErrors,
            details: error.validation
        });
    }
    if (error instanceof zod_1.ZodError) {
        return reply.status(400).send({
            success: false,
            message: 'Validation error',
            errors: error.flatten().fieldErrors,
        });
    }
    if (error instanceof bad_request_error_1.BadRequestError) {
        return reply.status(400).send({
            success: false,
            message: error.message,
        });
    }
    if (error instanceof unauthorized_error_1.UnauthorizedError) {
        return reply.status(401).send({
            success: false,
            message: error.message,
        });
    }
    if (error instanceof forbidden_error_1.ForbiddenError) {
        return reply.status(403).send({
            success: false,
            message: error.message,
        });
    }
    console.error(error);
    // send error to some observability platform
    // like Sentry or Datadog
    return reply.status(500).send({
        success: false,
        message: 'Internal server error',
    });
};
exports.errorHandler = errorHandler;
