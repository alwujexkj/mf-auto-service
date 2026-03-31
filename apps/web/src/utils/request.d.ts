interface ApiResponse<T = any> {
    code: number;
    message: string;
    data: T;
}
declare const request: {
    get<T = any>(url: string, params?: object): Promise<T>;
    post<T = any>(url: string, data?: object): Promise<T>;
    put<T = any>(url: string, data?: object): Promise<T>;
    delete<T = any>(url: string, params?: object): Promise<T>;
    upload<T = any>(url: string, file: File): Promise<T>;
};
export default request;
export type { ApiResponse };
//# sourceMappingURL=request.d.ts.map