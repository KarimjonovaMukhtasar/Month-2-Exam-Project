import {Router} from "express"
import {getAll, getOne, createOne, updateOne, deleteOne, search} from "../controller/boards.controller.js"
import { validate } from "../validations/validate.js"
import {validateBoardName} from "../validations/boards.validator.js"

const BoardRouter = Router()
BoardRouter.get("/search", search)
BoardRouter.get("/", getAll)
BoardRouter.get("/:id", getOne)
BoardRouter.post("/", validate(validateBoardName), createOne)
BoardRouter.put("/:id", validate(validateBoardName), updateOne)
BoardRouter.delete("/:id", deleteOne)

export default BoardRouter