let { verifyAuthToken } = require('./jwtProvider')
let userController = require("../controllers/users")
module.exports = {
    checkLogin: async function (req, res, next) {
        try {
            let token = req.headers.authorization;
            if (!token || !token.startsWith('Bearer')) {
                res.status(404).send("ban chua dang nhap")
                return
            }
            token = token.split(" ")[1];
            let result = verifyAuthToken(token);
            let user = await userController.FindUserById(result.id);
            if (user) {
                req.user = user
                next()
            } else {
                res.status(404).send("ban chua dang nhap")
            }
        } catch (error) {
            res.status(404).send("ban chua dang nhap")
        }
    }
}
