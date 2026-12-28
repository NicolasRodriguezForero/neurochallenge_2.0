"""Da permiso de administración a la primera cuenta.

Si ya existe una cuenta con ese correo: ADMIN_EMAIL=... python -m app.db.create_admin_user
Si no, la crea: ADMIN_EMAIL=... ADMIN_PASSWORD=... python -m app.db.create_admin_user
"""

import os
import sys

from app.config.security import get_password_hash
from app.db.session import SessionLocal
from app.models import User


def main() -> None:
    email = os.getenv("ADMIN_EMAIL", "").lower()
    password = os.getenv("ADMIN_PASSWORD", "")
    if not email:
        sys.exit("Define ADMIN_EMAIL")
    with SessionLocal() as db:
        if db.query(User).filter(User.is_superuser.is_(True)).first():
            print("Ya existe una cuenta de administración.")
            return
        existente = db.query(User).filter(User.email == email).first()
        if existente:
            existente.is_superuser = True
            db.commit()
            print(f"{existente.username} ahora administra.")
            return
        if len(password) < 12:
            sys.exit("No hay una cuenta con ese correo. Define ADMIN_PASSWORD (12 caracteres o más) para crearla")
        db.add(User(
            username=os.getenv("ADMIN_USERNAME", "admin"), email=email,
            password=get_password_hash(password), is_superuser=True, correo_verificado=True,
        ))
        db.commit()
        print("Cuenta de administración creada.")


if __name__ == "__main__":
    main()
