import pool from "../config/db.js"

async function getAll(req, res) {
    try {
        const { page = 1, limit = 10 } = req.query
        const pageNum = parseInt(page)
        const limitNum = parseInt(limit)
        const offset = (pageNum - 1) * limitNum
        const allBoards = await pool.query(`SELECT * from boards OFFSET $1 LIMIT $2`, [offset, limitNum])
        if (allBoards.rows.length === 0) {
            return res.status(404).json({ message: `NOT FOUND ANY DATA IN BOARDS DATABASE`, data: allBoards.rows })
        }
        return res.status(200).json({ message: `SUCCESSFULLY RETRIEVED ALL DATA FROM BOARDS database`, data: allBoards.rows,
                total: allBoards.rows.length,  page: pageNum, limit: limitNum
        })
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: `ERROR IN THE SERVER`, error: error.message })
    }

}

async function getOne(req, res) {
    try {
        const { id } = req.params
        const BoardIdCheck = await pool.query(`SELECT * from boards where id = $1`, [id])
        if (BoardIdCheck.rows.length === 0) {
            return res.status(404).json({ message: `NOT FOUND A BOARD ID IN BOARDS DATABASE`, id: id })
        }
        return res.status(200).json({ message: `SUCCESSFULLY FOUND A BOARD`, data: BoardIdCheck.rows[0] })
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: `ERROR IN THE SERVER`, error: error.message })
    }

}

async function createOne(req, res) {
    try {
        const { title } = req.validatedData
        const { rows } = await pool.query(`INSERT into boards (title) VALUES ($1) returning * `, [title])
        if (rows.length === 0) {
            return res.status(500).json({ message: `ERROR WHILE CREATING A NEW BOARD` })
        }
        return res.status(201).json({ message: `CREATED SUCCESSFULLY A NEW BOARD!`, data: rows[0] })
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: `ERROR IN THE SERVER`, error: error.message })
    }
}

async function updateOne(req, res) {
    try {
        const { id } = req.params
        const { title } = req.validatedData
        const BoardIdCheck = await pool.query(`SELECT * from boards where id = $1`, [id])
        if (BoardIdCheck.rows.length === 0) {
            return res.status(404).json({ message: `NOT FOUND A BOARD ID IN BOARDS DATABASE`, id: id })
        }
        const { rows } = await pool.query(`UPDATE boards SET title = $1 where id = $2 returning *`, [title, id])
        if (rows.length === 0) {
            return res.status(500).json({ message: `ERROR WHILE UPDATING A NEW BOARD` })
        }
        return res.status(200).json({ message: `UPDATED SUCCESSFULLY A NEW BOARD!`, data: rows[0] })
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: `ERROR IN THE SERVER`, error: error.message })
    }
}

async function deleteOne(req, res) {
    try {
        const { id } = req.params
        const BoardIdCheck = await pool.query(`SELECT * from boards where id = $1`, [id])
        if (BoardIdCheck.rows.length === 0) {
            return res.status(404).json({ message: `NOT FOUND A BOARD ID IN BOARDS DATABASE`, id: id })
        }
        const { rows } = await pool.query(`Delete from  boards  where id = $1 returning * `, [id])
        if (rows.length === 0) {
            return res.status(500).json({ message: `ERROR WHILE DELETING A NEW BOARD` })
        }
        return res.status(200).json({ message: `DELETED SUCCESSFULLY A NEW BOARD!`, data: rows[0] })

    } catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: `ERROR IN THE SERVER`, error: error.message })
    }
}

async function search(req,res){
    try{
        const keys = Object.keys(req.query)
        const values = Object.values(req.query)
        if(!keys || !values){
            return res.status(404).json({message: `NOT ENTERED ANY SEARCH!`})
        }
        const {page=1, limit=10} = req.query
        const pageNum = +page
        const limitNum = +limit
        const offset = (pageNum - 1) * limitNum
        const Keys = keys.map((key,i) => `${key} ILIKE $${i+1}`)
        const Values = values.map((v)=> `%${v}%`)
        const query = `SELECT * from boards where ${Keys.join("  OR   ")} OFFSET $${Values.length+1} LIMIT $${Values.length+2}`
        const result  = await pool.query(query, [...Values, offset, limitNum])
        if(result.rows.length === 0){
            return res.status(404).json({message: `NOT FOUND ANY RESULT FOR THIS SEARCH`})
        }
        return res.status(200).json({
            message: `SUCCESSFULLY FOUND FOR THE SEARCH`,
            data: result.rows,
            page: pageNum,
            limit: limitNum,
            total: result.rows.length
        })

    }catch(error){
        console.log(error.message)
        return res.status(500).json({ message: `ERROR IN THE SERVER`, error: error.message })
    }
}

export {getAll, getOne, createOne, updateOne, deleteOne, search}