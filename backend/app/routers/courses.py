from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from ..deps import get_db, require_student
from ..models import Course, User
from ..schemas import CourseListOut, CourseOut

router = APIRouter(prefix="/api/courses", tags=["courses"])

_COURSE_LOAD = (selectinload(Course.schedules),)


@router.get("", response_model=CourseListOut)
def search_courses(
    q: str | None = Query(default=None, max_length=100),
    semester: str | None = Query(default=None, max_length=30),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=50),
    _user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> CourseListOut:
    stmt = select(Course)
    if q and q.strip():
        like = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(Course.course_code.like(like), Course.name.like(like))
        )
    if semester and semester.strip():
        stmt = stmt.where(Course.semester == semester.strip())

    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    courses = db.scalars(
        stmt.options(*_COURSE_LOAD)
        .order_by(Course.course_code, Course.semester)
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()
    return CourseListOut(
        items=[CourseOut.model_validate(course) for course in courses],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{course_id}", response_model=CourseOut)
def get_course(
    course_id: int,
    _user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> CourseOut:
    course = db.get(Course, course_id, options=list(_COURSE_LOAD))
    if course is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Course not found"
        )
    return CourseOut.model_validate(course)
