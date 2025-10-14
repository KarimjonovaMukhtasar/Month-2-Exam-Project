import { z } from "zod"

export const validateColumnName = z.object({
    title: z.string({ invalid_type_error: `COLUMN Title must be string!` }).min(2, `Too short COLUMN Title`).max(40, `TOO LONG to name`)
})