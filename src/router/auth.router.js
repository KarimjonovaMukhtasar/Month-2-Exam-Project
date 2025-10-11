import {Router} from "express"
import { registerUser, loginUser } from "../controller/auth.controller.js"
import {validate } from "../validations/validate.js"
import {validateRegister, validateLogin} from "../validations/auth.validator.js"

const AuthRouter = Router()
AuthRouter.post("/", validate(validateRegister), registerUser)
AuthRouter.post("/", validate(validateLogin), loginUser)

export default AuthRouter