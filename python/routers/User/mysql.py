from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import DateTime, Integer, String, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Mapped, mapped_column

from routers.db import Base, sessionDep

# 公共字段用抽象基类：__abstract__ = True 表示不建表、不要求主键
class People(Base):
    __abstract__ = True
    create_time: Mapped[datetime] = mapped_column(DateTime, default=datetime.now)
    update_time: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.now, onupdate=datetime.now
    )


class ManPeople(People):
    # 定义表名，Base.metadata.create_all 才能找到表
    __tablename__ = "man_people"
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, comment="主键id")
    name: Mapped[str] = mapped_column(String(255), comment="姓名")
    age: Mapped[int] = mapped_column(Integer, comment="年龄")


# 路由
router = APIRouter()


class ManBase(BaseModel):
    name: str
    age: int
# 演示：通过 Depends(sessionDep) 拿到会话，正常会自动 commit，异常自动 rollback
@router.post("/addMan")
async def addMan(param: ManBase, session: AsyncSession = Depends(sessionDep)):
    man = ManPeople(**param.__dict__)
    session.add(man)
    await session.flush()  # 拿到自增 id（不提交，交给 sessionDep 统一 commit）
    return {"id": man.id, "name": man.name, "age": man.age}


@router.get("/deleteMan/{id}")
async def deleteMan(id: int, session: AsyncSession=Depends(sessionDep)):
    result = await session.get(ManPeople, id)
    if(result is None):
        raise HTTPException(status_code=404, detail="没找到")
    await session.delete(result)
    await session.commit()
    return {"id": id}


@router.post("/updateMan")
async def updateMan(id: int, param: ManBase, session: AsyncSession = Depends(sessionDep)):
    result = await session.get(ManPeople, id)
    if result is None:
        raise HTTPException(status_code=404, detail="Man not found")
    result.name = param.name
    result.age = param.age
    await session.commit()
    return {"id": id, "name": param.name, "age": param.age}
@router.get("/getMan/{id}")
async def getMan(id: int, session: AsyncSession = Depends(sessionDep)):
    # 主键查询：session.get() 直接返回实体或 None，不能接 .scalar_one_or_none()
    man = await session.get(ManPeople, id)
    if man is None:
        raise HTTPException(status_code=404, detail="Man not found")
    return {"id": man.id, "name": man.name, "age": man.age}


@router.get("/getManByName/{name}")
async def getManByName(name: str, session: AsyncSession = Depends(sessionDep)):
    # execute 查全部：all() 得到 list[Row]，每行是 (实体,) 的元组，row[0] 才是实体
    result = await session.execute(select(ManPeople).where(ManPeople.name != name))
    rows = result.all()
    if not rows:
        raise HTTPException(status_code=404, detail="Man not found")
    # 解包写法：for (man,) in rows
    return [{"id": row[0].id, "name": row[0].name, "age": row[0].age} for row in rows]


    # rows = (await session.scalars(select(ManPeople).where(ManPeople.name != name))).all()
    # return [{"id": m.id, "name": m.name, "age": m.age} for m in rows]
@router.get("/getLimitSkip")
async def getLimitSkip(limit: int = 10, skip: int = 0, session: AsyncSession = Depends(sessionDep)):
    # execute 查全部：all() 得到 list[Row]，每行是 (实体,) 的元组，row[0] 才是实体
    # 分页查询，limit是每一页数量，skip是跳过的数量
    result = await session.execute(select(ManPeople).limit(limit).offset(skip))
    rows = result.all()
    if not rows:
        raise HTTPException(status_code=404, detail="Man not found")
    # 解包写法：for (man,) in rows
    return [{"id": row[0].id, "name": row[0].name, "age": row[0].age} for row in rows]
