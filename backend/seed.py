# backend/seed.py
from app import db, Movie, app

with app.app_context():
    movies = [
        Movie(title="The Matrix", director="Wachowski", genre="Sci-Fi", platform="Netflix", status="completed", rating=4.7),
        Movie(title="Stranger Things", director="Duffer Brothers", genre="Sci-Fi", platform="Netflix", status="watching", episodes_total=25, episodes_watched=5, rating=4.5),
        Movie(title="Inception", director="Christopher Nolan", genre="Sci-Fi", platform="Prime", status="completed", rating=4.8),
        Movie(title="The Office", director="Greg Daniels", genre="Comedy", platform="Prime", status="wishlist"),
    ]
    db.session.bulk_save_objects(movies)
    db.session.commit()
    print("Seeded sample movies.")
