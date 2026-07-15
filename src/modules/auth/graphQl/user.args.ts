import { GraphQLInt, GraphQLNonNull, GraphQLString } from "graphql";
import { GenderType } from "./user.type";

export const getUserArgs = {
    name: { type: new GraphQLNonNull(GraphQLString) },

}
export const createUserArgs = {
    name: { type: new GraphQLNonNull(GraphQLString) },
    id: { type: new GraphQLNonNull(GraphQLInt) },
    age: { type: new GraphQLNonNull(GraphQLInt) },
    gender: { type: new GraphQLNonNull(GenderType) },


}