import pool from "../config/db.js"

async function getAll(req, res, next) {
    try {
        const { page = 1, limit = 10 } = req.query
        const pageNum = parseInt(page)
        const limitNum = parseInt(limit)
        const offset = (pageNum - 1) * limitNum
        const allcolumnss = await pool.query(`SELECT * from columnss OFFSET $1 LIMIT $2`, [offset, limitNum])
        if (allcolumnss.rows.length === 0) {
            const error = new Error(`NOT FOUND ANY DATA IN columns DATABASE`)
            error.status = 404
            return next(error)
        }
        return res.status(200).json({ message: `SUCCESSFULLY RETRIEVED ALL DATA FROM columnss database`, data: allcolumnss.rows,
                total: allcolumnss.rows.length,  page: pageNum, limit: limitNum
        })
    } catch (error){
        console.error(error.message)
        return next(error)
}
}

async function getOne(req, res, next) {
    try {
        const { id } = req.params
        const columnIdCheck = await pool.query(`SELECT * from columnss where id = $1`, [id])
        if (columnIdCheck.rows.length === 0) {
            const error = new Error(`NOT FOUND A column ID IN columnss DATABASE`)
            error.status = 404
            return next(error)
        }
        return res.status(200).json({ message: `SUCCESSFULLY FOUND A column`, data: columnIdCheck.rows[0] })
    } catch (error) {
        console.error(error.message)
        return next(error)
    }
}

async function createOne(req, res, next){
    try {
        const { title } = req.validatedData
        const {board_id} = req.body
        const boardIdCheck = await pool.query(`SELECT * from boards where id = $1`, [board_id])
        if(boardIdCheck.rows.length === 0){
            const error = new Error(`NOT FOUND SUCH A BOARD ID!`)
            error.status = 404
            return next(error)
        }
        const { rows } = await pool.query(`INSERT into columnss (title, board_id) VALUES ($1, $2) returning * `, [title, board_id])
        if (rows.length === 0) {
            const error = new Error(`ERROR WHILE CREATING A NEW column`)
            return next(error)
        }
        return res.status(201).json({ message: `CREATED SUCCESSFULLY A NEW column!`, data: rows[0] })
    } catch (error) {
        console.error(error.message)
        return next(error)
    }
}

async function updateOne(req, res, next) {
    try {
        const { id } = req.params
        const { title } = req.validatedData
        const columnIdCheck = await pool.query(`SELECT * from columnss where id = $1`, [id])
        if (columnIdCheck.rows.length === 0) {
            const error = new Error(`NOT FOUND A column ID IN columnss DATABASE`)
            error.status = 404
            return next(error)
        }
        const { rows } = await pool.query(`UPDATE columnss SET title = $1 where id = $2 returning *`, [title, id])
        if (rows.length === 0) {
            const error = new Error(`ERROR WHILE UPDATING A NEW column` )
            return next(error)
        }
        return res.status(200).json({ message: `UPDATED SUCCESSFULLY A NEW column!`, data: rows[0] })
    } catch (error) {
        console.error(error.message)
        return next(error)
    }
}

async function deleteOne(req, res, next) {
    try {
        const { id } = req.params
        const columnIdCheck = await pool.query(`SELECT * from columnss where id = $1`, [id])
        if (columnIdCheck.rows.length === 0){
            const error = new Error(`NOT FOUND A column ID IN columnss DATABASE`)
            error.status = 404
            return next(error)
        }
        const { rows } = await pool.query(`Delete from  columnss  where id = $1 returning * `, [id])
        if (rows.length === 0) {
            const error = new Error(`ERROR WHILE DELETING A NEW column`)
            return next(error)
        }
        return res.status(200).json({ message: `DELETED SUCCESSFULLY A NEW column!`, data: rows[0] })

    } catch (error) {
        console.error(error.message)
        return next(error)
    }
}

async function search(req,res, next){
    try{
        const keys = Object.keys(req.query)
        const values = Object.values(req.query)
        if(!keys || !values){
            const error = new Error(`NOT ENTERED ANY SEARCH!`)
            return next(error)
        }
        const {page=1, limit=10} = req.query
        const pageNum = +page
        const limitNum = +limit
        const offset = (pageNum - 1) * limitNum
        const Keys = keys.map((key,i) => `${key} ILIKE $${i+1}`)
        const Values = values.map((v)=> `%${v}%`)
        const query = `SELECT * from columnss where ${Keys.join("  OR   ")} OFFSET $${Values.length+1} LIMIT $${Values.length+2}`
        const result  = await pool.query(query, [...Values, offset, limitNum])
        if(result.rows.length === 0){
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
    }catch(error){
        console.error(error.message)
        return next(error)
    }
}

export {getAll, getOne, createOne, updateOne, deleteOne, search}