import { Router } from "express"
import UserRouter from "./users.router.js"
import BoardRouter from "./boards.router.js"
import TaskRouter from "./tasks.router.js"
import SetupRouter from "./setup.router.js"

const MainRouter =  Router()
MainRouter.use(express.json())
MainRouter.use("/setup", SetupRouter)
MainRouter.use("/users", UserRouter)
MainRouter.use("/boards", BoardRouter)
MainRouter.use("/tasks", TaskRouter)

export default MainRouter

