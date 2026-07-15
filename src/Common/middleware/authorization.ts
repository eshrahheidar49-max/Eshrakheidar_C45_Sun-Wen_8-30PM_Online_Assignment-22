import { AppError } from "../utils/global-error-handller";

export const authorization = async(roles : string[], role: string) => {

    if (!roles.includes(role)) {
        throw new AppError("UnAuthorized");
    }

}; 