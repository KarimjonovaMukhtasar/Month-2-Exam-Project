import pool from "../config/db.js"
import * as bcrypt from "bcrypt"

export const registerUser = async (req,res, next)=>{
    try{
        const {name, email, password } = req.validatedData
        const hashedPassword = await bcrypt.hash(password, 10)
        const {rows} = await pool.query(`INSERT INTO users (name, email, password) VALUES ($1, $2, $3)`, [name, email,hashedPassword])
        if(rows.length === 0){
            const error = new Error(`ERROR WHILE REGISTERING A NEW USER!`)
            error.status(500)
            return next(error)
        }
        return res
    }catch(error){
        console.error(error.message)
        return next(error)
    }
}