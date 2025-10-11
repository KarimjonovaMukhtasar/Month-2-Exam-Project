import pool from "../config/db.js"

async function getAll(req, res, next) {
    try {
        const { page = 1, limit = 10 } = req.query
        const pageNum = parseInt(page)
        const limitNum = parseInt(limit)
        const offset = (pageNum - 1) * limitNum
        const allusers = await pool.query(`SELECT * from users OFFSET $1 LIMIT $2`, [offset, limitNum])
        if (allusers.rows.length === 0) {
            const error = new Error(`NOT FOUND ANY DATA IN users DATABASE`)
            error.status = 404
            return next(error)
        }
        return res.status(200).json({
            message: `SUCCESSFULLY RETRIEVED ALL DATA FROM users database`, data: allusers.rows,
            total: allusers.rows.length, page: pageNum, limit: limitNum
        })
    } catch (error) {
        console.error(error.message)
        return next(error)
    }
}

async function getOne(req, res, next) {
    try {
        const { id } = req.params
        const userIdCheck = await pool.query(`SELECT * from users where id = $1`, [id])
        if (userIdCheck.rows.length === 0) {
            const error = new Error(`NOT FOUND A user ID IN USERS DATABASE`)
            error.status = 404
            return next(error)
        }
        return res.status(200).json({ message: `SUCCESSFULLY FOUND A USER`, data: userIdCheck.rows[0] })
    } catch (error) {
        console.error(error.message)
        return next(error)
    }

}

async function createOne(req, res, next) {
    try {
        const { name, email, password } = req.validatedData
        const { rows } = await pool.query(`INSERT into users ( name, email, password) VALUES ($1, $2, $3) returning * `, [name, email, password])
        if (rows.length === 0) {
            const error = new Error(`ERROR WHILE CREATING A NEW USER`)
            error.status = 404
            return next(error)
        }
        return res.status(201).json({ message: `CREATED SUCCESSFULLY A NEW USER!`, data: rows[0] })
    } catch (error) {
        console.error(error.message)
        return next(error)
    }
}



async function updateOne(req, res, next) {
    try {
        const { id } = req.params
        const { name, email, password } = req.validatedData
        const userIdCheck = await pool.query(`SELECT * from users where id = $1`, [id])
        if (userIdCheck.rows.length === 0) {
            const error = new Error(`NOT FOUND A USER ID IN USERS DATABASE`)
            error.status = 404
            return next(error)
        }
        let keys = Object.keys(req.validatedData)
        let values = Object.values(req.validatedData)

        let query = keys.map((key, i) => `${key} = $${i + 1}`)
        const { rows } = await pool.query(`UPDATE users SET ${query.join(" , ")} where id = $${keys.length + 1} returning *`, [...values, id])
        if (rows.length === 0) {
            const error = new Error(`ERROR WHILE UPDATING A NEW USER`)
            return next(error)
        }
        return res.status(200).json({ message: `UPDATED SUCCESSFULLY A NEW USER!`, data: rows[0] })
    } catch (error) {
        console.error(error.message)
        return next(error)
    }
}

async function deleteOne(req, res, next) {
    try {
        const { id } = req.params
        const userIdCheck = await pool.query(`SELECT * from users where id = $1`, [id])
        if (userIdCheck.rows.length === 0) {
            const error = new Error(`NOT FOUND A user ID IN userS DATABASE`)
            error.status = 404
            return next(error)
        }
        const { rows } = await pool.query(`Delete from  users  where id = $1 returning * `, [id])
        if (rows.length === 0) {
            const error = new Error(`ERROR WHILE DELETING A NEW user`)
            return next(error)
        }
        return res.status(200).json({ message: `DELETED SUCCESSFULLY A NEW user!`, data: rows[0] })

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
            const error = new Error(`NOT ENTERED ANY SEARCH!`)
            return next(error)
        }
        const { page = 1, limit = 10 } = req.query
        const pageNum = +page
        const limitNum = +limit
        const offset = (pageNum - 1) * limitNum
        const Keys = keys.map((key, i) => `${key} ILIKE $${i + 1}`)
        const Values = values.map((v) => `%${v}%`)
        const query = `SELECT * from users where ${Keys.join("  OR   ")} OFFSET $${Values.length + 1} LIMIT $${Values.length + 2}`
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

export { getAll, getOne, createOne, updateOne, deleteOne, search }