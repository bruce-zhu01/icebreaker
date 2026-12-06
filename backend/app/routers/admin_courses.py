from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from ..deps import get_course_or_404, get_db, require_admin
from ..models import Course, User
from ..schemas import CourseCreate, CourseOut, CourseUpdate

router = APIRouter(prefix="/api/admin/courses", tags=["admin-courses"])

_COURSE_LOAD = (selectinload(Course.schedules),)
_DUPLICATE_DETAIL = (
    "A course with this code already exists in the selected semester"
)


def _ensure_unique_code(
    db: Session, course_code: str, semester: str, exclude_id: int | None = None
) -> None:
    stmt = select(Course.id).where(
        Course.course_code == course_code, Course.semester == semester
    )
    if exclude_id is not None:
        stmt = stmt.where(Course.id != exclude_id)
    if db.scalar(stmt) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail=_DUPLICATE_DETAIL
        )


def _apply_course_fields(course: Course, payload: CourseCreate | CourseUpdate) -> None:
    course.course_code = payload.course_code
    course.name = payload.name
    course.description = payload.description
    course.semester = payload.semester
    course.instructor = payload.instructor


@router.get("", response_model=list[CourseOut])
def list_courses(
    _user: User = Depends(require_admin), db: Session = Depends(get_db)
) -> list[CourseOut]:
    courses = db.scalars(
        select(Course)
        .options(*_COURSE_LOAD)
        .order_by(Course.course_code, Course.semester)
    ).all()
    return [CourseOut.model_validate(course) for course in courses]


@router.get("/{course_id}", response_model=CourseOut)
def get_course(
    course_id: int,
    _user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> CourseOut:
    course = db.get(Course, course_id, options=list(_COURSE_LOAD))
    if course is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Course not found"
        )
    return CourseOut.model_validate(course)


@router.post("", response_model=CourseOut, status_code=status.HTTP_201_CREATED)
def create_course(
    payload: CourseCreate,
    _user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> CourseOut:
    _ensure_unique_code(db, payload.course_code, payload.semester)
    course = Course()
    _apply_course_fields(course, payload)
    db.add(course)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail=_DUPLICATE_DETAIL
        )
    return CourseOut.model_validate(course)


@router.put("/{course_id}", response_model=CourseOut)
def update_course(
    course_id: int,
    payload: CourseUpdate,
    _user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> CourseOut:
    course = get_course_or_404(db, course_id)
    _ensure_unique_code(db, payload.course_code, payload.semester, exclude_id=course.id)
    _apply_course_fields(course, payload)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail=_DUPLICATE_DETAIL
        )
    db.refresh(course)
    return CourseOut.model_validate(course)


@router.delete("/{course_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_course(
    course_id: int,
    _user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> Response:
    course = get_course_or_404(db, course_id)
    db.delete(course)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
