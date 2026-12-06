from datetime import time
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

UserRole = Literal["admin", "student"]


class LoginRequest(BaseModel):
    username: str = Field(min_length=1, max_length=50)
    password: str = Field(min_length=1, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    display_name: str
    role: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class UserBase(BaseModel):
    username: str = Field(min_length=1, max_length=50)
    display_name: str = Field(min_length=1, max_length=100)
    role: UserRole

    @field_validator("username", "display_name")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("value must not be blank")
        return value


class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=128)


class UserUpdate(UserBase):
    password: str | None = Field(default=None, min_length=8, max_length=128)


class ScheduleIn(BaseModel):
    day_of_week: int = Field(ge=1, le=7)
    start_time: time
    end_time: time
    room: str = Field(min_length=1, max_length=50)

    @field_validator("room")
    @classmethod
    def strip_room(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("room must not be blank")
        return value

    @model_validator(mode="after")
    def check_time_range(self) -> "ScheduleIn":
        if self.end_time <= self.start_time:
            raise ValueError("end_time must be after start_time")
        return self


class ScheduleCreate(ScheduleIn):
    pass


class ScheduleUpdate(ScheduleIn):
    pass


class ScheduleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    day_of_week: int
    start_time: time
    end_time: time
    room: str


class CourseIn(BaseModel):
    course_code: str = Field(min_length=1, max_length=20)
    name: str = Field(min_length=1, max_length=150)
    description: str | None = Field(default=None, max_length=5000)
    semester: str = Field(min_length=1, max_length=30)
    instructor: str | None = Field(default=None, max_length=100)

    @field_validator("course_code")
    @classmethod
    def normalize_code(cls, value: str) -> str:
        value = value.strip().upper()
        if not value:
            raise ValueError("course_code must not be blank")
        return value

    @field_validator("name", "semester")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("value must not be blank")
        return value

    @field_validator("description", "instructor")
    @classmethod
    def normalize_optional_text(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.strip()
        return value or None


class CourseCreate(CourseIn):
    pass


class CourseUpdate(CourseIn):
    pass


class CourseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    course_code: str
    name: str
    description: str | None
    semester: str
    instructor: str | None
    schedules: list[ScheduleOut]


class CourseListOut(BaseModel):
    items: list[CourseOut]
    total: int
    page: int
    page_size: int
