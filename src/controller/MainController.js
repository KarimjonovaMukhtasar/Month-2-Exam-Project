import pool  from "../config/db.js"
import * as bcrypt from "bcrypt"
import { checkifexists } from "../helpers/checkifexists.js"
export const MainController = (table) => ({
    async getAll(req, res, next) {
        try {
            const { page = 1, limit = 10 } = req.query
            const pageNum = parseInt(page)
            const limitNum = parseInt(limit)
            const offset = (pageNum - 1) * limitNum
            const all = await pool.query(`SELECT * from ${table} OFFSET $1 LIMIT $2`, [offset, limitNum])
            if (all.rows.length === 0) {
                const error = new Error(`NOT FOUND ANY DATA IN ${table} DATABASE`)
                error.status = 404
                return next(error)
            }
            return res.status(200).json({
                message: `SUCCESSFULLY RETRIEVED ALL DATA FROM ${table} database`, data: all.rows,
                total: all.rows.length, page: pageNum, limit: limitNum
            })
        } catch (error) {
            console.error(error.message)
            return next(error)
        }
    },
    async getOne(req, res, next) {
        try {
            const { id } = req.params
            const IdCheck = await pool.query(`SELECT * from  ${table} where id = $1`, [id])
            if (IdCheck.rows.length === 0) {
                const error = new Error(`NOT FOUND SUCH AN ID IN ${table} DATABASE`)
                error.status = 404
                return next(error)
            }
            return res.status(200).json({ message: `SUCCESSFULLY FOUND DATA`, data: IdCheck.rows[0] })
        } catch (error) {
            console.error(error.message)
            return next(error)
        }
    },
    async createOne(req, res, next, foreignCheck) {
        try {
            if(foreignCheck) {
                const { table, column, value } = foreignCheck
                const exists = await checkifexists(table, column, value)
                if (!exists) {
                    return res.status(404).json({ message: `${table} not found` })
                }
            }
            const data = req.validatedData || req.body
            if(data.password){
                const hashedPassword = await bcrypt.hash(data.password,10)
                data.password = hashedPassword
            }
            const keys = Object.keys(data)
            const vals = Object.values(data)
            const query = `INSERT INTO ${table} (${keys.join(", ")}) VALUES (${keys.map((_, i) => `$${i + 1}`).join(",")})
                RETURNING *`
            const { rows } = await pool.query(query, vals)
            return res.status(201).json({ message: `CREATED SUCCESSFULLY NEW DATA!`, data: rows[0] })
        } catch (error) {
            console.error(error.message)
            return next(error)
        }
    },
    async updateOne(req, res, next) {
        try {
            const { id } = req.params
            const IdCheck = await pool.query(`SELECT * from ${table} where id = $1`, [id])
            if (IdCheck.rows.length === 0) {
                const error = new Error(`NOT FOUND AN ID IN  ${table} DATABASE`)
                error.status = 404
                return next(error)
            }
            const keys = Object.keys(req.validatedData)
            const vals = Object.values(req.validatedData)
            const query = `UPDATE ${table} SET ${keys.map((k, i) => `${k}=$${i + 1}`).join(",")} WHERE id=$${keys.length + 1}
             RETURNING *`
            const { rows } = await pool.query(query, [...vals, req.params.id])
            return res.status(200).json({ message: `UPDATED SUCCESSFULLY NEW DATA!`, data: rows[0] })
        } catch (error) {
            console.error(error.message)
            return next(error)
        }
    },
    async deleteOne(req, res, next) {
        try {
            const { id } = req.params
            const IdCheck = await pool.query(`SELECT * from ${table} where id = $1`, [id])
            if (IdCheck.rows.length === 0) {
                const error = new Error(`NOT FOUND SUCH AN ID IN ${table} DATABASE`)
                error.status = 404
                return next(error)
            }
            const { rows } = await pool.query(`Delete from  ${table} where id = $1 returning * `, [id])
            return res.status(200).json({ message: `DELETED SUCCESSFULLY THE DATA!`, data: rows[0] })
        } catch (error) {
            console.error(error.message)
            return next(error)
        }
    },
    async search(req, res, next) {
        try {
            const keys = Object.keys(req.query)
            const values = Object.values(req.query)
            if (keys.length === 0) {
                return res.status(404).json({ message: `NO SEARCH PARAMETERS PROVIDED!` })
            }
            const { page = 1, limit = 10 } = req.query
            const pageNum = +page
            const limitNum = +limit
            const offset = (pageNum - 1) * limitNum
            const Keys = keys.map((key, i) => `${key} ILIKE $${i + 1}`)
            const Values = values.map((v) => `%${v}%`)
            const query = `SELECT * from ${table} where ${Keys.join("  OR   ")} OFFSET $${Values.length + 1} LIMIT $${Values.length + 2}`
            const result = await pool.query(query, [...Values, offset, limitNum])
            if (result.rows.length === 0) {
                const error = new Error(`NOT FOUND ANY RESULT FOR THIS SEARCH`)
                error.status = 404
                return next(error)
            }
            return res.status(200).json({
                message: `SUCCESSFULLY FOUND FOR THE SEARCH`,
                data: result.rows,
                page: pageNum,
                limit: limitNum,
                total: result.rows.length
            })
        } catch (error) {
            console.error(error.message)
            return next(error)
        }
    }
})