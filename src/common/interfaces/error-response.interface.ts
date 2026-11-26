export interface ErrorResponse {
    success: boolean; // trạng thái xử lý request
    statusCode: number; // HTTP status code
    message: string | string[]; // nội dung lỗi
    error: string; // tên loại lỗi
    timestamp: string; // thời điểm xảy ra lỗi
    path: string; // endpoint phát sinh lỗi
    method: string // HTTP method
}
