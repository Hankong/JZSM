// api.js
import request from "@/utils/request";

// 注册
export function signUp(data) {
    return request({
        url: "/api/register/",
        method: "post",
        data,
    });
}

// 登录
export function loginApi(data) {
    return request({
        url: "/api/auth/login/",
        method: "post",
        data,
    });
}
// 创建项目
export function createProject(data) {
    return request({
        url: "/api/projects/create/",
        method: "post",
        data,
    });
}
// 获取项目列表
export function getProjectList(params = {}) {
    return request({
        url: "/api/projects/list/",
        method: "get",
        params: params,
    });
}
//获取用户列表
export function getUserList() {
    return request({
        url: "/api/users/list/", // 替换为你后端实际的 userlist 接口路径（确保与 baseURL 拼接后正确）
        method: "get", // GET 请求（无需参数，省略 params）
    });
}
// 删除用户
export function deleteUserApi (userId) {
    return request ({
        url: `/api/del_user/${userId}/`,
        method: "delete"
    });
}
// 分配项目
export function assignProject(data) {
    return request({
        url: "/api/projects/assign/",
        method: "post",
        data,
    });
}
// 删除用户与项目的绑定关系
export function unassignProject(data = {}) {
    return request({
        url: "/api/projects/unassign/",
        method: "delete",
        data: data,
    });
}
// 获取图像列表，支持分页
export function getImageList(project_id, params = {}) {
    return request({
        url: `/api/projects/${project_id}/images/`,
        method: "get",
        params,
    });
}
// 上传图像
export function uploadImage(project_id, file) {
    const formData = new FormData()
    formData.append("project_id", project_id)
    formData.append("image", file)

    return request({
        url: "/api/images/upload/",
        method: "post",
        headers: {
            "Content-Type": "multipart/form-data"
        },
        data: formData
    })
}
// 删除图像
export function deleteImageApi (Image_Id) {
    return request ({
        url: `/api/images/delete/${Image_Id}/`,
        method: "delete"
    });
}
// 图像检测
export function detectImage(params) {
    const data = {
        image_id: params.image_id,
        material: params.material
    }

    if (params.split_shape) data.split_shape = params.split_shape
    if (params.threshold !== undefined && params.threshold !== null && params.threshold !== "") {
        data.threshold = params.threshold
    }
    if (params.area_unit) data.area_unit = params.area_unit
    if (params.distance_unit) data.distance_unit = params.distance_unit

    return request({
        url: "/api/images/detect/",
        method: "post",
        data
    })
}
// 上传并绑定点云图像
export function uploadCloudImage(original_image_id, file) {
    const formData = new FormData()
    formData.append("original_image_id", original_image_id)
    formData.append("image", file)

    return request({
        url: "/api/images/upload-cloud/",
        method: "post",
        headers: {
            "Content-Type": "multipart/form-data"
        },
        data: formData
    })
}