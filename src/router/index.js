import { Router } from "express"
import express from "express"
import UserRouter from "./users.router.js"
import BoardRouter from "./boards.router.js"
import TaskRouter from "./tasks.router.js"
import SetupRouter from "./setup.router.js"
import ColumnRouter from "./columns.router.js"
import TerminateRouter from "./terminate.router.js"
import AuthRouter from "./auth.router.js"

const MainRouter =  Router()
MainRouter.use(express.json())
MainRouter.use("/login" , AuthRouter)
MainRouter.use("/register", AuthRouter)
MainRouter.use("/setup", SetupRouter)
MainRouter.use("/terminate", TerminateRouter)
MainRouter.use("/users", UserRouter)
MainRouter.use("/boards", BoardRouter)
MainRouter.use("/boards/:board_id/tasks", TaskRouter)
MainRouter.use("/columns", ColumnRouter)

export default MainRouter

