import axios from "axios";
import { ElMessage } from "element-plus";

const service = axios.create({
    baseURL: "http://47.100.219.144:8080", // 后端地址
    timeout: 5000,
});

// 请求拦截器
service.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem("token");
        if (token) {
            config.headers["Authorization"] = "Bearer " + token;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// 响应拦截器
service.interceptors.response.use(
    (response) => {
        // 构建统一响应格式 { data: ..., code: ... }
        const responseData = {
            // 后端返回的原始数据作为 data 字段
            data: response.data,
            // 使用 HTTP 状态码作为 code
            code: response.status
        };

        // 200和201通常表示请求成功
        if (![200, 201].includes(responseData.code)) {
            // 错误信息优先使用后端返回的msg，没有则使用默认信息
            const errorMsg = response.data?.msg || `请求失败 (${responseData.code})`;
            ElMessage.error(errorMsg);
            return Promise.reject(responseData);
        }

        return responseData;
    },
    (error) => {
        const status = error.response?.status;
        const errorData = error.response?.data;
        let errorMsg = "服务器错误";
        // 优先使用后端返回的错误信息，其次用默认文案
        switch (status) {
            case 400:
                errorMsg = errorData.message || "请求参数错误。";
                break;
            case 401:
                errorMsg = errorData.message || "未授权，请登录。";
                break;
            case 403:
                errorMsg = errorData.message || "权限不足。";
                break;
            case 404:
                errorMsg = errorData.message || "请求资源不存在。";
                break;
            case 500:
                errorMsg = errorData.message || "服务器内部错误。";
                break;
            default:
                errorMsg = status ? `请求错误 (${status})` : "网络连接错误。";
        }

        ElMessage.error(errorMsg);

        // 错误时仍返回统一格式 { data, code }
        return Promise.reject({
            data: errorData || null,
            code: status || -1
        });
    }
);

export default service;
