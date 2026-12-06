from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..deps import get_course_or_404, get_db, require_admin
from ..models import Schedule, User
from ..schemas import ScheduleCreate, ScheduleOut, ScheduleUpdate

router = APIRouter(
    prefix="/api/admin/courses/{course_id}/schedules", tags=["schedules"]
)

_OVERLAP_DETAIL = "This time slot overlaps an existing schedule for the course"
_CONFLICT_DETAIL = "A schedule already starts at this day and time"


def _get_schedule(db: Session, course_id: int, schedule_id: int) -> Schedule:
    schedule = db.scalar(
        select(Schedule).where(
            Schedule.id == schedule_id, Schedule.course_id == course_id
        )
    )
    if schedule is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Schedule not found"
        )
    return schedule


def _ensure_no_overlap(
    db: Session,
    course_id: int,
    payload: ScheduleCreate | ScheduleUpdate,
    exclude_id: int | None = None,
) -> None:
    stmt = select(Schedule.id).where(
        Schedule.course_id == course_id,
        Schedule.day_of_week == payload.day_of_week,
        Schedule.start_time < payload.end_time,
        Schedule.end_time > payload.start_time,
    )
    if exclude_id is not None:
        stmt = stmt.where(Schedule.id != exclude_id)
    if db.scalar(stmt) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail=_OVERLAP_DETAIL
        )


@router.post("", response_model=ScheduleOut, status_code=status.HTTP_201_CREATED)
def create_schedule(
    course_id: int,
    payload: ScheduleCreate,
    _user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> ScheduleOut:
    get_course_or_404(db, course_id)
    _ensure_no_overlap(db, course_id, payload)
    schedule = Schedule(
        course_id=course_id,
        day_of_week=payload.day_of_week,
        start_time=payload.start_time,
        end_time=payload.end_time,
        room=payload.room,
    )
    db.add(schedule)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail=_CONFLICT_DETAIL
        )
    db.refresh(schedule)
    return ScheduleOut.model_validate(schedule)


@router.put("/{schedule_id}", response_model=ScheduleOut)
def update_schedule(
    course_id: int,
    schedule_id: int,
    payload: ScheduleUpdate,
    _user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> ScheduleOut:
    get_course_or_404(db, course_id)
    schedule = _get_schedule(db, course_id, schedule_id)
    _ensure_no_overlap(db, course_id, payload, exclude_id=schedule.id)
    schedule.day_of_week = payload.day_of_week
    schedule.start_time = payload.start_time
    schedule.end_time = payload.end_time
    schedule.room = payload.room
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail=_CONFLICT_DETAIL
        )
    db.refresh(schedule)
    return ScheduleOut.model_validate(schedule)


@router.delete("/{schedule_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_schedule(
    course_id: int,
    schedule_id: int,
    _user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> Response:
    get_course_or_404(db, course_id)
    schedule = _get_schedule(db, course_id, schedule_id)
    db.delete(schedule)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
