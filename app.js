import express from "express"
import morgan from "morgan"
import dotenv from "dotenv"
import {MainRouter} from ".routes/index.js"
dotenv.config()
const PORT = process.env.PORT || 4000
const app = express()
app.use(express.json())
app.use("/", MainRouter)
app.use(morgan('tiny'))
app.listen(PORT, ()=>{
    console.log(`THE SERVER IS RUNNING SUCCESSFULLY ON PORT ${PORT}`)
})

