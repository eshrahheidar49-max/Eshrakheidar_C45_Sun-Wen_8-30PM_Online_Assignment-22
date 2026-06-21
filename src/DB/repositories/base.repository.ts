// repository design pattern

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
        projection?: ProjectionType<TDocument>
    }
    ): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findOne(filter, projection)

    }
    async find({ filter, projection, options }: {
        filter: AnyKeys<TDocument>,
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
        filter: AnyKeys<TDocument>,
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