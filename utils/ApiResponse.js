class ApiResponse{
    constructor(statusCode,data=null,message=''){
        this.success=statusCode<400;
        this.message=message;
        this.data=data;
    }
}

module.exports=ApiResponse;
