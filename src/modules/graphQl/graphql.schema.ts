import { graphql, GraphQLBoolean, GraphQLEnumType, GraphQLInputObjectType, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLScalarType, GraphQLSchema, GraphQLString } from "graphql";
import { AppError } from "../../Common/utils/global-error-handller";
import userFields from "../auth/graphQl/user.fields";
import { resolve } from "node:dns";

userFields.query
export const gql_schema = new GraphQLSchema({
    query: new GraphQLObjectType({
        name: "first",
        description: "query info",
        fields: {
            ...userFields.query()
        }
    }),
    // mutation: new GraphQLObjectType({
    //     name: "mutation",
    //     fields: {
    // //      ...userFields.mutation()
    //     }
    // })
})

