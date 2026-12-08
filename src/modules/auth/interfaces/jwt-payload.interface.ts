export interface JwtPayload {
    sub: string // MongoDB User ID 
    type: "access" | "refresh" // phân biệt 2 loại token
    sid?: string // session ID
    jti: string // ID riêng cho mỗi JWT
    iat?: number // thời gian tạo token
    exp?: number // thời gian hết hạn
    iss?: string
    aud?: string
}
