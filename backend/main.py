from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Field, Session, SQLModel, create_engine, select

# --- MODÈLES ---


class Produit(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    reference: str
    quantite: int = Field(default=0, ge=0)  # ge = greater equal


# Modèle spécifique pour la mise à jour (permet de ne modifier qu'un seul champ si besoin)
class ProduitUpdate(SQLModel):
    name: str | None = None
    reference: str | None = None
    quantite: int | None = None


# --- BASE DE DONNÉES ---

sqlite_file_name = "stock.db"
sqlite_url = f"sqlite:///{sqlite_file_name}"

engine = create_engine(sqlite_url, echo=True)

# Création des tables
SQLModel.metadata.create_all(engine)


# --- APPLICATION ---

app = FastAPI()

origins = [
    "http://localhost:5173",  # Port par défaut de Vite/React
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- ROUTES (CRUD) ---


@app.get("/produits", response_model=list[Produit])
def get_produits() -> list[Produit]:
    with Session(engine) as session:
        return session.exec(select(Produit)).all()


@app.get("/produits/{produit_id}", response_model=Produit)
def get_produit(produit_id: int) -> Produit:
    with Session(engine) as session:
        produit = session.get(Produit, produit_id)
        if not produit:
            raise HTTPException(status_code=404, detail="Produit non trouvé")
        return produit


@app.post("/produits", response_model=Produit)
def create_produit(produit: Produit) -> Produit:
    with Session(engine) as session:
        session.add(produit)
        session.commit()
        session.refresh(produit)
        return produit


@app.patch("/produits/{produit_id}", response_model=Produit)
def update_produit(produit_id: int, produit_update: ProduitUpdate) -> Produit:
    with Session(engine) as session:
        produit_db = session.get(Produit, produit_id)
        if not produit_db:
            raise HTTPException(status_code=404, detail="Produit non trouvé")

        # On met à jour uniquement les champs envoyés dans la requête
        # update_data = produit_update.model_dump(exclude_unset=True)
        # for key, value in update_data.items():
        #     setattr(produit_db, key, value)

        update_data = produit_update.model_dump(exclude_unset=True)
        produit_db.sqlmodel_update(update_data)

        session.add(produit_db)
        session.commit()
        session.refresh(produit_db)
        return produit_db


@app.delete("/produits/{produit_id}")
def delete_produit(produit_id: int):
    with Session(engine) as session:
        produit = session.get(Produit, produit_id)
        if not produit:
            raise HTTPException(status_code=404, detail="Produit non trouvé")

        session.delete(produit)
        session.commit()
        return {"ok": True, "message": "Produit supprimé avec succès"}


