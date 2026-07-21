
import BaseRepository from "./base.repository";

import { Model } from "mongoose";

import chatModel, { IChat } from "../model/chat.model";


class chatRepository extends BaseRepository<IChat> {
    constructor(protected readonly model: Model<IChat>=chatModel) {

        super(model)
    }
   


}
export default chatRepository