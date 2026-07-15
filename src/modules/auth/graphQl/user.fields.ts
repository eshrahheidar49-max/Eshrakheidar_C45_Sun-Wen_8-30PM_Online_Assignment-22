import { resolve } from "node:dns";
import { AppError } from "../../../Common/utils/global-error-handller";
import { GenderType, UserType } from "./user.type";
import { graphql, GraphQLBoolean, GraphQLEnumType, GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLScalarType, GraphQLSchema, GraphQLString } from "graphql";
import { createUserArgs, getUserArgs } from "./user.args";
import authService from "../auth.service";
import { authentication_gql } from "../../../Common/middleware/authentication";
import { authorization } from "../../../Common/middleware/authorization";
import { validation_gql } from "../../../Common/middleware/validation";
import { argon2 } from "node:crypto";
import { getUserSchema } from "../auth.validation";


export class userFields {
    constructor() {

    }
    query = () => {
        return {

            // getUser: {
            //     type: UserType,
            //     args: getUserArgs
            //     ,
            //     resolve: (parent: any, args: any) => {
            //         return authService.getUser(args)
            //     }
            // },
            listUsers: {
                type: new GraphQLList(UserType),
                resolve: async (parent: any, args: any, context: any) => {


                    return authService.getUsers()
                }
            },

            getUser: {
                type: UserType,
                args: {
                    token: {
                        type: new GraphQLNonNull(GraphQLString)
                    }
                }, resolve: async (parent: any, args: any, context: any) => {
                    await validation_gql(getUserSchema, args)
                    const { user, decoded } = await authentication_gql(args.token)
                    await authorization(["user", "admin"], user?.role!)
                    return authService.getUser(user._id)
                }
            }
        }
    }
    // mutation = () => {
    //     return {
    //         createUser: {
    //             type: new GraphQLList(UserType),
    //             args: createUserArgs,



    //             resolve: (parent: any, args: any) => {
    //                 const { id, name, age, gender } = args
    //                 const userExist = users.find(user => user.id == id)
    //                 if (userExist) {
    //                     throw new AppError("user already exist")
    //                 }
    //                 users.push({ id, name, age, gender })
    //                 return users
    //             }
    //         }
    //     }
    // }
}
export default new userFields()