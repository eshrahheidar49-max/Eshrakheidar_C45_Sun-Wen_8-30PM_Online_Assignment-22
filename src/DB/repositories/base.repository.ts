// repository design pattern

import { populate } from "dotenv";
import { AnyKeys, ProjectionType, QueryFilter, QueryOptions, Types, UpdateQuery } from "mongoose";
import { HydratedDocument, Model } from "mongoose";
import { file } from "zod";


abstract class BaseRepository<TDocument> {
    constructor(protected readonly model: Model<TDocument>) {
    }
    async create(data: AnyKeys<TDocument>): Promise<HydratedDocument<TDocument>> {
        return this.model.create(data)
    }
    async findById(id: Types.ObjectId): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findById(id)
    }
    async findOne({ filter, projection }: {
        filter: QueryFilter<TDocument>,
        projection?: ProjectionType<TDocument>,
        options?: QueryOptions<TDocument>

    }
    ): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findOne(filter, projection)

    }
    async find({ filter, projection, options }: {
        filter: QueryFilter<TDocument>,
        projection?: ProjectionType<TDocument>,
        options?: QueryOptions<TDocument>


    }): Promise<HydratedDocument<TDocument>[]> {
        return this.model.find(filter, projection)
            .sort(options?.sort)
            .skip(options?.skip!)
            .limit(options?.limit!)

    }
    async findByIdAndUpdate({ id, update, options }: {
        id: Types.ObjectId,
        update: UpdateQuery<TDocument>,
        options?: QueryOptions<TDocument>
    }): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findByIdAndUpdate(id, update, { new: true, ...options })
    }
    async findOneAndUpdate({ filter, update, options }: {
        filter: QueryFilter<TDocument>,
        update: UpdateQuery<TDocument>,
        options?: QueryOptions<TDocument>
    }): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findOneAndUpdate(filter, update, { new: true, ...options })
    }

    async deleteById(id: string): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findByIdAndDelete(id);
    }
    async findOneAndDelete(filter: QueryFilter<TDocument>): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findOneAndDelete(filter);
    }

    //كل ما اعمل get لاي حاحة هحتاج ال pagination
    //بالتالي هعمله في ال BaseRepository بدل ما اكبته كل مره
    async pagination<T>({
        page,
        limit,
        sort,
        populate,
        search
    }: {
        page?: number,//optional,type:number
        limit?: number,
        sort?: any,
        populate?: any,
        search?: QueryFilter<T>,
    }) {
        page = +page! || 1
        limit = +limit! || 1

        if (page < 1) page = 1 //لو بعت بيدج ب صفر او ماينس
        if (limit < 1) limit = 1

        const skip = (page - 1) * limit
        const [data, totalDoc] = await Promise.all([
            await this.model.find({ ...(search ?? {}) }).limit(limit).skip(skip).sort(sort).populate(populate).exec(),
            //لو عايزة ارجع عدد ال documents
            await this.model.countDocuments({ ...(search ?? {}) })
        ])
        const totalPages = Math.ceil(totalDoc / limit) // علشان ميكونش رقم كسر 
        return {
            meta: {
                cuurentPage: page,
                limit,
                totalDoc,
                totalPages
            }
            ,
            data

        }
    }























    // async findById(id: Types.ObjectId): Promise<HydratedDocument<TDocument> | null> {
    //     return this.model.findById(id)
    //     //ليه |null =>لان الناتج من ال findById {}|| null

    // }
    // async findOne({ filter, projection }: {
    //     filter: QueryFilter<TDocument>,
    //     projection: ProjectionType<TDocument>
    // }): Promise<HydratedDocument<TDocument> | null> {
    //     return this.model.findOne(filter, projection)

    // }
    // async find({ filter, projection ,options}: {
    //     filter: QueryFilter<TDocument>,
    //     projection: ProjectionType<TDocument>,
    //       options: QueryOptions<TDocument>
    // }): Promise<HydratedDocument<TDocument> []> {
    //     // ليه []
    //     return this.model.find(filter, projection,options)
    //     // .skip(options?.skip)
    //     // .sort(options?.sort)
    //     // .limit(options.limit)

    // }

}
export default BaseRepository