
import BaseRepository from "./base.repository";
import userModel, { IUser } from "../model/user.model";
import { Model } from "mongoose";
import { AppError } from "../../Common/utils/global-error-handller";


class userRepository extends BaseRepository<IUser> {
    constructor(protected readonly model: Model<IUser>=userModel) {

        super(model)
    }
    // هنمعل هنا بقا اي لوجيك خاص بالuser بسسسس
    async checkUser(email:string){
        const userExist=await this.model.findOne({filter:{email}})
        if(userExist){
            throw new AppError("This user is arleady exist",409)
        }
    }


}
export default userRepository