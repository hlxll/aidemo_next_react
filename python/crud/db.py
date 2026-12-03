from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase

# 异步引擎：mysql+aiomysql 需要安装 aiomysql；此时不会真正连接数据库
engine = create_async_engine(
    "mysql+aiomysql://root:20170808xllXLL@112.124.15.47:3306/fastapi",
    echo=True,  # 可选，输出 SQL 日志
    pool_size=5,  # 连接池大小
    max_overflow=10,  # 最大溢出连接数
)

# 所有模型必须继承同一个 Base，create_all 才能找到所有表
class Base(DeclarativeBase):
    pass


# 会话工厂：全局唯一，绑定同一个 engine（连接池）
asyncSessionLocal = async_sessionmaker(
    engine,
    expire_on_commit=False,  # 提交后会话不过期，不会重新查询数据库
    class_=AsyncSession,
)


# 建表：engine.begin() 拿到异步连接，run_sync 里跑同步的 create_all
# 调用前必须确保所有模型模块已被 import（类定义时会自动登记进 Base.metadata）
async def createTable():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


# FastAPI 依赖：每个请求拿一个会话，正常提交，异常回滚
# 这里被挂载到路由，每次会创建一个连接
# yield是依赖注入的固定写法，depends挂载使用
async def sessionDep():
    async with asyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except SQLAlchemyError:
            # 只有数据库自身的错误才包装成 500
            await session.rollback()
            raise HTTPException(status_code=500, detail="数据库操作失败")
        except Exception:
            # 路由里主动抛的 HTTPException（如 404）要原样抛出去，不能被吞成 500
            await session.rollback()
            raise
