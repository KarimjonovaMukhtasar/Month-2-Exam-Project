import { MainController} from "./MainController.js"
const boardController = MainController("boards")
export const {getAll, getOne, createOne, updateOne, deleteOne, search } = boardController