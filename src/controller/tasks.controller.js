import pool from "../config/db.js"

async function getAll(req, res, next) {
    try {
        const { board_id } = req.params
        const boardIdCheck = await pool.query(`SELECT * from boards where id = $1`, [board_id])
        if (boardIdCheck.rows.length === 0) {
            const error = new Error(`NOT FOUND SUCH A BOARD ID!`)
            error.status = 404
            return next(error)
        }
        const { page = 1, limit = 10 } = req.query
        const pageNum = parseInt(page)
        const limitNum = parseInt(limit)
        const offset = (pageNum - 1) * limitNum
        const alltasks = await pool.query(`SELECT * from tasks OFFSET $1 LIMIT $2`, [offset, limitNum])
        if (alltasks.rows.length === 0) {
            const error = new Error(`NOT FOUND ANY DATA IN tasks DATABASE`)
            error.status = 404
            return next(error)
        }
        return res.status(200).json({
            message: `SUCCESSFULLY RETRIEVED ALL DATA FROM tasks database`, data: alltasks.rows,
            total: alltasks.rows.length, page: pageNum, limit: limitNum
        })
    } catch (error) {
        console.error(error.message)
        return next(error)
    }
}

async function getOne(req, res, next) {
    try {
        const { id } = req.params
        const taskIdCheck = await pool.query(`SELECT * from tasks where id = $1`, [id])
        if (taskIdCheck.rows.length === 0) {
            const error = new Error(`NOT FOUND A task ID IN tasks DATABASE`)
            error.status = 404
            return next(error)
        }
        return res.status(200).json({ message: `SUCCESSFULLY FOUND A task`, data: taskIdCheck.rows[0] })
    } catch (error) {
        console.error(error.message)
        return next(error)
    }

}

async function createOne(req, res, next) {
    try {
        const { title, order, description } = req.validatedData
        const { board_id, column_id, user_id } = req.body
        const boardIdCheck = await pool.query(`SELECT * from boards where id = $1`, [board_id])
        if (boardIdCheck.rows.length === 0) {
            const error = new Error(`NOT FOUND A board ID IN boards DATABASE`)
            error.status = 404
            return next(error)
        }
        const columnIdCheck = await pool.query(`SELECT * from columns where id = $1`, [column_id])
        if (columnIdCheck.rows.length === 0) {
            const error = new Error(`NOT FOUND A column ID IN columns DATABASE`)
            error.status = 404
            return next(error)
        }
        const userIdCheck = await pool.query(`SELECT * from users where id = $1`, [user_id])
        if (userIdCheck.rows.length === 0) {
            const error = new Error(`NOT FOUND A user ID IN users DATABASE`)
            error.status = 404
            return next(error)
        }
        const newColumn = await pool.query(`INSERT into columns (name) VALUES ($1) returning *`, [order])
        if (newColumn.rows.length === 0) {
            const error = new Error( `ERROR WHILE CREATING A NEW COLUMN!`)
            error.status = 404
            return next(error)
        }
        const { rows } = await pool.query(`INSERT into tasks (title, order, description, board_id, column_id, user_id) VALUES ($1, $2, $3, $4, $5, $6) returning * `, [title, order, description, board_id, column_id, user_id])
        if (rows.length === 0) {
            const error = new Error( `ERROR WHILE CREATING A NEW task`)
            return next(error)
        }
        return res.status(201).json({ message: `CREATED SUCCESSFULLY A NEW task! and a new COLUMN`, task: rows[0], column: newColumn.rows[0] })
    } catch (error) {
        console.error(error.message)
        return next(error)
    }
}

async function updateOne(req, res, next) {
    try {
        const { id } = req.params
        const taskIdCheck = await pool.query(`SELECT * from tasks where id = $1`, [id])
        if (taskIdCheck.rows.length === 0) {
            const error = new Error(`NOT FOUND A task ID IN tasks DATABASE`)
            error.status = 404
            return next(error)
        }
        let keys = Object.keys(req.validatedData)
        let values = Object.values(req.validatedData)

        let query = keys.map((key, i) => `${key} = $${i + 1}`)
        const { rows } = await pool.query(`UPDATE tasks SET ${query.join(" , ")} where id = $${keys.length + 1} returning *`, [...values, id])
        if (rows.length === 0) {
            const error = new Error(`ERROR WHILE UPDATING A NEW task` )
            return next(error)
        }
        return res.status(200).json({ message: `UPDATED SUCCESSFULLY A NEW task!`, data: rows[0] })
    } catch (error) {
        console.error(error.message)
        return next(error)
    }
}

async function deleteOne(req, res, next) {
    try {
        const { id } = req.params
        const taskIdCheck = await pool.query(`SELECT * from tasks where id = $1`, [id])
        if (taskIdCheck.rows.length === 0) {
            const error = new Error(`NOT FOUND A task ID IN tasks DATABASE`)
            error.status = 404
            return next(error)
        }
        const { rows } = await pool.query(`Delete from  tasks  where id = $1 returning * `, [id])
        if (rows.length === 0) {
            const error = new Error(`ERROR WHILE DELETING A NEW task`)
            return next(error)
        }
        return res.status(200).json({ message: `DELETED SUCCESSFULLY A NEW task!`, data: rows[0] })

    } catch (error) {
        console.error(error.message)
        return next(error)
    }
}

async function search(req, res, next) {
    try {
        const keys = Object.keys(req.query)
        const values = Object.values(req.query)
        if (!keys || !values) {
            const error= new Error(`NOT ENTERED ANY SEARCH!`)
            return next(error)
        }
        const { page = 1, limit = 10 } = req.query
        const pageNum = +page
        const limitNum = +limit
        const offset = (pageNum - 1) * limitNum
        const Keys = keys.map((key, i) => `${key} ILIKE $${i + 1}`)
        const Values = values.map((v) => `%${v}%`)
        const query = `SELECT * from tasks where ${Keys.join("  OR   ")} OFFSET $${Values.length + 1} LIMIT $${Values.length + 2}`
        const result = await pool.query(query, [...values, offset, limitNum])
        if (result.rows.length === 0) {
            const error = new Error(`NOT FOUND ANY RESULT FOR THIS SEARCH`)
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

export { getAll, getOne, createOne, updateOne, deleteOne, search }