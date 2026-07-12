
import BaseRepository from "./base.repository";
import  { IPost } from "../model/post.model";
import { Model } from "mongoose";
import { AppError } from "../../Common/utils/global-error-handller";
import postModel from "../model/post.model";


class postRepository extends BaseRepository<IPost> {
    constructor(protected readonly model: Model<IPost>=postModel) {

        super(model)
    }
   


}
export default postRepository