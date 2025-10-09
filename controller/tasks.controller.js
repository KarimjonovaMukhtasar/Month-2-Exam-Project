import pool from "../config/db.js"

async function getAll(req, res) {
    try {
        const { page = 1, limit = 10 } = req.query
        const pageNum = parseInt(page)
        const limitNum = parseInt(limit)
        const offset = (pageNum - 1) * limitNum
        const alltasks = await pool.query(`SELECT * from tasks OFFSET $1 LIMIT $2`, [offset, limitNum])
        if (alltasks.rows.length === 0) {
            return res.status(404).json({ message: `NOT FOUND ANY DATA IN tasks DATABASE`, data: alltasks.rows })
        }
        return res.status(200).json({
            message: `SUCCESSFULLY RETRIEVED ALL DATA FROM tasks database`, data: alltasks.rows,
            total: alltasks.rows.length, page: pageNum, limit: limitNum
        })
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: `ERROR IN THE SERVER`, error: error.message })
    }

}

async function getOne(req, res) {
    try {
        const { id } = req.params
        const taskIdCheck = await pool.query(`SELECT * from tasks where id = $1`, [id])
        if (taskIdCheck.rows.length === 0) {
            return res.status(404).json({ message: `NOT FOUND A task ID IN tasks DATABASE`, id: id })
        }
        return res.status(200).json({ message: `SUCCESSFULLY FOUND A task`, data: taskIdCheck.rows[0] })
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: `ERROR IN THE SERVER`, error: error.message })
    }

}

async function createOne(req, res) {
    const client = pool.connect()
    try {
        client.query(`BEGIN`)
        const { title, order, description } = req.validatedData
        const { board_id, column_id, user_id } = req.body
        const boardIdCheck = await client.query(`SELECT * from boards where id = $1`, [board_id])
        if (boardIdCheck.rows.length === 0) {
            return res.status(404).json({ message: `NOT FOUND A board ID IN boards DATABASE`, id: board_id })
        }
        const columnIdCheck = await client.query(`SELECT * from columns where id = $1`, [column_id])
        if (columnIdCheck.rows.length === 0) {
            return res.status(404).json({ message: `NOT FOUND A column ID IN columns DATABASE`, id: column_id })
        }
        const userIdCheck = await client.query(`SELECT * from users where id = $1`, [user_id])
        if (userIdCheck.rows.length === 0) {
            return res.status(404).json({ message: `NOT FOUND A user ID IN users DATABASE`, id: user_id })
        }
        const newColumn = await client.query(`INSERT into columns (name) VALUES ($1) returning *`, [order])
        if(newColumn.rows.length === 0){
            return res.status(500).json({message: `ERROR WHILE CREATING A NEW COLUMN!`})
        }
        const { rows } = await client.query(`INSERT into tasks (title, order, description, board_id, column_id, user_id) VALUES ($1, $2, $3, $4, $5, $6) returning * `, [title, order, description, board_id, column_id, user_id])
        if (rows.length === 0) {
            return res.status(500).json({ message: `ERROR WHILE CREATING A NEW task` })
        }
        await client.query("COMMIT")
        return res.status(201).json({ message: `CREATED SUCCESSFULLY A NEW task! and a new COLUMN`, task: rows[0], column: newColumn.rows[0] })
    } catch (error) {
        console.log(error.message)
        await client.query("ROLLBACK")
        return res.status(500).json({ message: `ERROR IN THE SERVER`, error: error.message })
    } finally{
        client.release()
    }
}

async function updateOne(req, res) {
    try {
        const { id } = req.params
        const taskIdCheck = await pool.query(`SELECT * from tasks where id = $1`, [id])
        if (taskIdCheck.rows.length === 0) {
            return res.status(404).json({ message: `NOT FOUND A task ID IN tasks DATABASE`, id: id })
        }
        let keys = Object.keys(req.validatedData)
        let values = Object.values(req.validatedData)

        let query = keys.map((key, i) => `${key} = $${i + 1}`)
        const { rows } = await pool.query(`UPDATE tasks SET ${query.join(" , ")} where id = $${keys.length+1} returning *`, [...values, id])
        if (rows.length === 0) {
            return res.status(500).json({ message: `ERROR WHILE UPDATING A NEW task` })
        }
        return res.status(200).json({ message: `UPDATED SUCCESSFULLY A NEW task!`, data: rows[0] })
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: `ERROR IN THE SERVER`, error: error.message })
    }
}

async function deleteOne(req, res) {
    try {
        const { id } = req.params
        const taskIdCheck = await pool.query(`SELECT * from tasks where id = $1`, [id])
        if (taskIdCheck.rows.length === 0) {
            return res.status(404).json({ message: `NOT FOUND A task ID IN tasks DATABASE`, id: id })
        }
        const { rows } = await pool.query(`Delete from  tasks  where id = $1 returning * `, [id])
        if (rows.length === 0) {
            return res.status(500).json({ message: `ERROR WHILE DELETING A NEW task` })
        }
        return res.status(200).json({ message: `DELETED SUCCESSFULLY A NEW task!`, data: rows[0] })

    } catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: `ERROR IN THE SERVER`, error: error.message })
    }
}

async function search(req, res) {
    try {
        const keys = Object.keys(req.query)
        const values = Object.values(req.query)
        if (!keys || !values) {
            return res.status(404).json({ message: `NOT ENTERED ANY SEARCH!` })
        }
        const { page = 1, limit = 10 } = req.query
        const pageNum = +page
        const limitNum = +limit
        const offset = (pageNum - 1) * limitNum
        const Keys = keys.map((key, i) => `${key} ILIKE $${i + 1}`)
        const Values = values.map((v) => `%${v}%`)
        const query = `SELECT * from tasks where ${Keys.join("  OR   ")} OFFSET $${Values.length + 1} LIMIT $${Values.length+2}`
        const result = await pool.query(query, [...values, offset, limitNum])
        if (result.rows.length === 0) {
            return res.status(404).json({ message: `NOT FOUND ANY RESULT FOR THIS SEARCH` })
        }
        return res.status(200).json({
            message: `SUCCESSFULLY FOUND FOR THE SEARCH`,
            data: result.rows,
            page: pageNum,
            limit: limitNum,
            total: result.rows.length
        })

    } catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: `ERROR IN THE SERVER`, error: error.message })
    }
}

export { getAll, getOne, createOne, updateOne, deleteOne, search }