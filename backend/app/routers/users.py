from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..deps import get_db, require_admin
from ..models import User
from ..schemas import UserCreate, UserOut, UserUpdate
from ..security import hash_password

router = APIRouter(prefix="/api/admin/users", tags=["admin-users"])

_DUPLICATE_DETAIL = "Username already exists"


def _get_user_or_404(db: Session, user_id: int) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
        )
    return user


def _admin_count(db: Session) -> int:
    return db.scalar(select(func.count()).where(User.role == "admin")) or 0


def _ensure_username_available(
    db: Session, username: str, exclude_id: int | None = None
) -> None:
    stmt = select(User.id).where(User.username == username)
    if exclude_id is not None:
        stmt = stmt.where(User.id != exclude_id)
    if db.scalar(stmt) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail=_DUPLICATE_DETAIL
        )


@router.get("", response_model=list[UserOut])
def list_users(
    _user: User = Depends(require_admin), db: Session = Depends(get_db)
) -> list[UserOut]:
    users = db.scalars(select(User).order_by(User.id)).all()
    return [UserOut.model_validate(user) for user in users]


@router.get("/{user_id}", response_model=UserOut)
def get_user(
    user_id: int,
    _user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> UserOut:
    return UserOut.model_validate(_get_user_or_404(db, user_id))


@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(
    payload: UserCreate,
    _user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> UserOut:
    _ensure_username_available(db, payload.username)
    user = User(
        username=payload.username,
        password_hash=hash_password(payload.password),
        role=payload.role,
        display_name=payload.display_name,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail=_DUPLICATE_DETAIL
        )
    return UserOut.model_validate(user)


@router.put("/{user_id}", response_model=UserOut)
def update_user(
    user_id: int,
    payload: UserUpdate,
    current: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> UserOut:
    target = _get_user_or_404(db, user_id)

    if target.id == current.id and payload.role != target.role:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You cannot change your own role",
        )
    if (
        target.role == "admin"
        and payload.role != "admin"
        and _admin_count(db) <= 1
    ):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot demote the last admin account",
        )

    _ensure_username_available(db, payload.username, exclude_id=target.id)
    target.username = payload.username
    target.display_name = payload.display_name
    target.role = payload.role
    if payload.password:
        target.password_hash = hash_password(payload.password)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail=_DUPLICATE_DETAIL
        )
    db.refresh(target)
    return UserOut.model_validate(target)


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    current: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> Response:
    target = _get_user_or_404(db, user_id)

    if target.id == current.id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You cannot delete your own account",
        )
    if target.role == "admin" and _admin_count(db) <= 1:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete the last admin account",
        )

    db.delete(target)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
