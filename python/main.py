from __future__ import annotations
from contextlib import asynccontextmanager
from math import pi

from fastapi import Depends, FastAPI, HTTPException, Path, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, HTMLResponse
from pydantic import BaseModel, Field
from starlette.responses import JSONResponse, PlainTextResponse

from routers.db import createTable  # noqa: F401  全局唯一的 engine / Base / 会话工厂
from routers.User import mysql  # noqa: F401  必须 import，ManPeople 才会登记进 Base.metadata


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 启动时建表；数据库连不上只打印错误，不阻塞其他接口
    try:
        await createTable()
        print("MySQL 表结构初始化完成")
    except Exception as e:
        print("MySQL 初始化失败（服务继续运行）:", e)
    yield


# from orderPack.order import create_order
app = FastAPI(
    title="AI-Demo FastAPI",
    version="0.1.0",
    description="最小 FastAPI 脚手架",
    lifespan=lifespan,
)

# 允许前端开发服务器跨域调用，按需收紧,
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# 中间件，用于在请求前和响应后执行操作
# 传递请求的call_next函数，用于调用下一个中间件或路由函数
# 多个中间件，自下而上
@app.middleware("http")
async def middle1(request, call_next):
    print("请求前", request.url)
    print("请求前", request.method)
    response = await call_next(request)
    print("响应后", response.status_code)
    return response
app.include_router(mysql.router, prefix="/api", tags=["mysql"])

# 装饰器
@app.get("/", tags=["health"])
async def root() -> dict:
    # create_order()
    return {"message": "ok", "service": "fastapi"}

# 查询参数，路径不定义，参数定义后，直接获取路径？后面的参数，使用query定义参数限制
# 三个点表示必填，可以换成默认值
# 用于get方法
@app.get("/name", response_class=PlainTextResponse)
async def getName(age: int=Query(..., description="年龄", lt=120)) -> dict:
    if age > 100:
        # 自定义异常
        raise HTTPException(status_code=400, detail="年龄不能大于100")
    return PlainTextResponse(str({"status": "up", "age": age}))

# 路由参数，限制大小范围，查询参数使用Path装饰器定义参数,
# 用于get方法
@app.get("/health/{dict}", response_class=JSONResponse, tags=["health"])
async def health(dict: int=Path(..., gt=2, lt=10, description="字典")) -> dict:
    return {"status": "up", "dict": dict}

@app.get("/html", response_class=HTMLResponse)
async def htmlFun():
    return """
    <html>
        <head>
            <title>FastAPI</title>
        </head>
        <body>
            <h1>Hello FastAPI</h1>
        </body>
    </html>
    """


# 请求体参数，路径不定义，参数定义后，直接获取请求体参数，使用request定义参数限制
class User(BaseModel):
    name: str=Field(..., description="名称", min_length=2, max_length=10)
    age: int=Field(..., description="年龄", gt=0, lt=100)

# 自定义响应数据类型
class responseModel(BaseModel):
    status: str=Field(..., description="状态")
    name: str=Field(..., description="名称")
@app.post("/changeName", tags=["name"], response_model=responseModel)
async def postName(user: User) -> dict:
    return {"status": "up", "name": f"名称 {user.name}年龄{user.age}"}


# 返回文件类型
@app.get("/file", response_class=FileResponse)
async def getFile():
    return FileResponse("./public/idcard.png")


# 申明依赖参数
async def common_param(
    skip: int=Query(0, description="跳过数量"),
    limit: int=Query(10, description="每页数量"),
):
    return {"skip": skip, "limit": limit}

# 依赖注入
@app.get("/libraryInject")
async def libraryInject(common_param: dict=Depends(common_param)):
    return {"message": "libraryInject", "common_param": common_param}
        
