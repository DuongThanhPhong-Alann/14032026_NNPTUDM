let express = require('express')
let router = express.Router()
let userController = require('../controllers/users')
let { RegisterValidator, ChangePasswordValidator, validatedResult } = require('../utils/validator')
let bcrypt = require('bcrypt')
let { signAuthToken } = require('../utils/jwtProvider')
const { check } = require('express-validator')
const { checkLogin } = require('../utils/authHandler')

router.post('/register', RegisterValidator, validatedResult, async function (req, res, next) {
    let { username, password, email } = req.body;
    let newUser = await userController.CreateAnUser(
        username, password, email, '69b2763ce64fe93ca6985b56'
    )
    res.send(newUser)
})
router.post('/login', async function (req, res, next) {
    let { username, password } = req.body;
    let user = await userController.FindUserByUsername(username);
    if (!user) {
        res.status(404).send({
            message: "thong tin dang nhap khong dung"
        })
        return;
    }
    if (!user.lockTime || user.lockTime < Date.now()) {
        if (bcrypt.compareSync(password, user.password)) {
            user.loginCount = 0;
            await user.save();
            let token = signAuthToken({
                id: user._id,
            }, {
                expiresIn: '1h'
            })
            res.send(token)
        } else {
            user.loginCount++;
            if (user.loginCount == 3) {
                user.loginCount = 0;
                user.lockTime = new Date(Date.now() + 60 * 60 * 1000)
            }
            await user.save();
            res.status(404).send({
                message: "thong tin dang nhap khong dung"
            })
        }
    } else {
        res.status(404).send({
            message: "user dang bi ban"
        })
    }

})
router.get('/me',checkLogin, function (req,res,next) {
    res.send(req.user)
})

function normalizeChangePasswordBody(req, res, next) {
    // API contract uses oldpassword/newpassword, but accept oldPassword/newPassword too.
    if (req.body && req.body.oldPassword && !req.body.oldpassword) {
        req.body.oldpassword = req.body.oldPassword
    }
    if (req.body && req.body.newPassword && !req.body.newpassword) {
        req.body.newpassword = req.body.newPassword
    }
    next()
}

router.post('/change-password', checkLogin, normalizeChangePasswordBody, ChangePasswordValidator, validatedResult, async function (req, res, next) {
    try {
        let { oldpassword, newpassword } = req.body

        if (!bcrypt.compareSync(oldpassword, req.user.password)) {
            res.status(400).send({ message: "oldpassword khong dung" })
            return
        }

        req.user.password = newpassword
        await req.user.save()

        res.send({ message: "doi mat khau thanh cong" })
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

module.exports = router;
