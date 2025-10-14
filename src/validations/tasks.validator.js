import { z } from "zod"

export const validateTaskInfo = z.object({
    title: z.string({ invalid_type_error: `Task Title must be string!` }).min(2, `Too short TASk Title`),
    order: z.number({ invalid_type_error: `TASK ORDER MUST BE A NUMBER` }),
    description: z.string({ invalid_type_error: `DESCRRIPTION MUST BE STRING!` })
})

export const validateTaskUpdate = z.object({
    title: z.string({ invalid_type_error: `Task Title must be string!` }).min(2, `Too short TASk Title`).optional(),
    order: z.number({ invalid_type_error: `TASK ORDER MUST BE A NUMBER` }).optional(),
    description: z.string({ invalid_type_error: `DESCRRIPTION MUST BE STRING!` }).optional()
})