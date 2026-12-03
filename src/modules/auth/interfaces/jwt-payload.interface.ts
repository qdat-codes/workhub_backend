export interface JwtPayload {
    sub: string
    email: string
    type: "access" | "refresh"
    sid?: string
    iat?: number
    exp?: number
}
