
import BaseRepository from "./base.repository";
import commentModel, { IComment } from "../model/comment.model";
import { Model } from "mongoose";

class commentRepository extends BaseRepository<IComment> {
    constructor(protected readonly model: Model<IComment> = commentModel) {

        super(model)
    }



}
export default commentRepository