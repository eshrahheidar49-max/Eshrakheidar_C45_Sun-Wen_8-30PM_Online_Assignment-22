import Jwt, { JwtPayload, Secret, SignOptions, VerifyOptions } from "jsonwebtoken"


export class TokenService {
    constructor() {

    }
    GenerateToken = ({
        payload,
        secret_key,
        options
    }: {
        payload: object,
        secret_key: Secret,
        options?: SignOptions,
    }) => {
        return Jwt.sign(payload, secret_key, options)
    }
    VerifyToken = ({
        token,
        secret_key,
        options
    }: {
        token: string,
        secret_key: Secret,
        options?: VerifyOptions,

    }): JwtPayload => {
        return Jwt.verify(token, secret_key, options) as JwtPayload
    }
}
export default new TokenService()















