"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class BaseRepository {
    model;
    constructor(model) {
        this.model = model;
    }
    async create(data) {
        return this.model.create(data);
    }
    async findById(id) {
        return this.model.findById(id);
    }
    async findOne({ filter, projection }) {
        return this.model.findOne(filter, projection);
    }
    async find({ filter, projection, options }) {
        return this.model.find(filter, projection)
            .sort(options?.sort)
            .skip(options?.skip)
            .limit(options?.limit);
    }
    async findByIdAndUpdate({ id, update, options }) {
        return this.model.findByIdAndUpdate(id, update, { new: true, ...options });
    }
    async findOneAndUpdate({ filter, update, options }) {
        return this.model.findOneAndUpdate(filter, update, { new: true, ...options });
    }
    async deleteById(id) {
        return this.model.findByIdAndDelete(id);
    }
    async findOneAndDelete(filter) {
        return this.model.findOneAndDelete(filter);
    }
    async pagination({ page, limit, sort, populate, search }) {
        page = +page || 1;
        limit = +limit || 1;
        if (page < 1)
            page = 1;
        if (limit < 1)
            limit = 1;
        const skip = (page - 1) * limit;
        const [data, totalDoc] = await Promise.all([
            await this.model.find({ ...(search ?? {}) }).limit(limit).skip(skip).sort(sort).populate(populate).exec(),
            await this.model.countDocuments({ ...(search ?? {}) })
        ]);
        const totalPages = Math.ceil(totalDoc / limit);
        return {
            meta: {
                cuurentPage: page,
                limit,
                totalDoc,
                totalPages
            },
            data
        };
    }
}
exports.default = BaseRepository;
