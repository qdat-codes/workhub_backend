import { registerAs } from "@nestjs/config";

export default registerAs('jwt', () => ({
    // access token
    accessSecret: process.env.JWT_ACCESS_SECRET,
    accessExpiresIn: Number(process.env.JWT_ACCESS_EXPIRES_IN) ?? 900, // 15 minutes

    // refresh token
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: Number(process.env.JWT_REFRESH_EXPIRES_IN) ?? 604800, // 7 days

    // bcrypt
    saltRounds: Number(process.env.BCRYPT_SALT_ROUNDS) ?? 12, // số lần hash password
}))
