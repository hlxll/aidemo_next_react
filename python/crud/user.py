from crud.db import Base
from sqlalchemy import DateTime, Integer, String
from datetime import datetime
from sqlalchemy.orm import Mapped, mapped_column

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
