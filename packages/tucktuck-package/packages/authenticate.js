const { verify } = require("../services/jwt.service");

function authenticate(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader) {

        return res.status(401).json({
            message: "Missing token"
        });

    }

    const token = authHeader.replace("Bearer ", "");

    try {

        req.user = verify(token);

        next();

    } catch {

        return res.status(401).json({
            message: "Invalid token"
        });

    }

}

module.exports = authenticate;