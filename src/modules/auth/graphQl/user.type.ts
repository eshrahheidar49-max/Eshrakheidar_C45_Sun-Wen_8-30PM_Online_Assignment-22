
import { graphql, GraphQLBoolean, GraphQLEnumType, GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLScalarType, GraphQLSchema, GraphQLString } from "graphql";

export let GenderType = new GraphQLEnumType({
    name: "genderType",
    values: {
        male: { value: "male" },
        female: { value: "female" }
    }
})
export let UserType = new GraphQLObjectType({
    name: "getUsers",
    fields: {
        _id: { type: GraphQLID },
        firstName: { type: GraphQLString },
        age: { type: GraphQLInt },
        lastName: { type: GraphQLString },
        email: { type: GraphQLString },
        phone: { type: GraphQLString },
        profilePicture: { type: GraphQLString },



    }
})