# Receptbanken

En webbapp för att dela recept, byggd med React och Strapi 5 (SQLite). Besökare kan söka och filtrera recept. Inloggade kan också skapa, redigera och ta bort egna recept och kommentera.

Gjort av: Samira Jama, individuellt projekt.

## Tekniska val

### 1. Datamodellen först

Jag planerade datamodellen innan jag började koda.

```mermaid
erDiagram
    USER ||--o{ RECIPE : skriver
    USER ||--o{ COMMENT : skriver
    CATEGORY ||--o{ RECIPE : innehåller
    RECIPE ||--o{ COMMENT : har
    RECIPE }o--o{ TAG : "märks med"
```

### 2. Bara ägaren kan ändra

En egen controller kontrollerar att den inloggade är den som skrev receptet innan något ändras eller tas bort. Annars svarar API:et `403`. Författaren sätts från inloggningen (JWT), så man kan inte skapa recept i någon annans namn.

### 3. Egna endpoints

- `most-commented`: de mest kommenterade recepten
- `random`: ett slumpat recept
- `stats`: statistik per kategori
- `mine`: den inloggades egna recept

### 4. Automatisk setup

Behörigheter och exempeldata läggs in när Strapi startar, så projektet fungerar direkt utan inställningar i admin-panelen.

## Behörigheter

| Funktion                    | Besökare | Inloggad  |
| --------------------------- | :------: | :-------: |
| Läsa, söka, filtrera        |    Ja    |    Ja     |
| Skapa recept och kommentera |   Nej    |    Ja     |
| Ändra och ta bort           |   Nej    | Bara egna |

## API

| Metod        | Endpoint                      | Beskrivning                          |
| ------------ | ----------------------------- | ------------------------------------ |
| POST         | `/api/auth/local/register`    | Skapa konto                          |
| POST         | `/api/auth/local`             | Logga in                             |
| GET          | `/api/recipes`                | Alla recept                          |
| GET          | `/api/recipes/:id`            | Ett recept                           |
| POST         | `/api/recipes`                | Skapa recept\*                       |
| PUT          | `/api/recipes/:id`            | Ändra eget recept\*                  |
| DELETE       | `/api/recipes/:id`            | Ta bort eget recept\*                |
| GET          | `/api/recipes/most-commented` | Mest kommenterade                    |
| GET          | `/api/recipes/random`         | Slumpat recept                       |
| GET          | `/api/recipes/stats`          | Statistik                            |
| GET          | `/api/recipes/mine`           | Mina recept\*                        |
| POST         | `/api/comments`               | Skriv kommentar\*                    |
| PUT / DELETE | `/api/comments/:id`           | Ändra eller ta bort egen kommentar\* |

\* kräver inloggning

## Köra projektet

Kräver Node.js 22 eller senare.

**Backend**

```bash
cd backend
npm install
npm run setup
npm run develop
```

**Frontend** (i en ny terminal)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Öppna http://localhost:5173. Testkonto: `demo@receptbanken.se` / `Demo1234`.
