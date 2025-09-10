# backend/app.py
import os
from datetime import datetime
from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS

# -- Setup
app = Flask(__name__)
CORS(app)  # allow frontend to call API

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
DB_PATH = os.path.join(BASE_DIR, 'moviemate.db')
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + DB_PATH
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# -- Model
class Movie(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(250), nullable=False)
    director = db.Column(db.String(200))
    genre = db.Column(db.String(100))
    platform = db.Column(db.String(100))
    status = db.Column(db.String(50))  # watching, completed, wishlist
    episodes_total = db.Column(db.Integer, default=0)
    episodes_watched = db.Column(db.Integer, default=0)
    rating = db.Column(db.Float, nullable=True)
    review = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'director': self.director,
            'genre': self.genre,
            'platform': self.platform,
            'status': self.status,
            'episodes_total': self.episodes_total,
            'episodes_watched': self.episodes_watched,
            'rating': self.rating,
            'review': self.review,
            'created_at': self.created_at.isoformat()
        }

# Create DB on first run
with app.app_context():
    db.create_all()

# -- Routes
@app.route('/api/movies', methods=['GET'])
def list_movies():
    q = Movie.query
    # filters
    genre = request.args.get('genre')
    platform = request.args.get('platform')
    status = request.args.get('status')
    search = request.args.get('q')
    sort_by = request.args.get('sort_by')

    if genre:
        q = q.filter(Movie.genre.ilike(f'%{genre}%'))
    if platform:
        q = q.filter(Movie.platform.ilike(f'%{platform}%'))
    if status:
        q = q.filter(Movie.status == status)
    if search:
        q = q.filter((Movie.title.ilike(f'%{search}%')) | (Movie.director.ilike(f'%{search}%')))

    if sort_by == 'rating':
        q = q.order_by(Movie.rating.desc().nullslast())
    elif sort_by == 'new':
        q = q.order_by(Movie.created_at.desc())
    else:
        q = q.order_by(Movie.title.asc())

    movies = q.all()
    return jsonify([m.to_dict() for m in movies]), 200

@app.route('/api/movies/<int:movie_id>', methods=['GET'])
def get_movie(movie_id):
    m = Movie.query.get_or_404(movie_id)
    return jsonify(m.to_dict()), 200

@app.route('/api/movies', methods=['POST'])
def add_movie():
    data = request.json or {}
    title = data.get('title')
    if not title:
        return jsonify({'error': 'Title is required'}), 400

    m = Movie(
        title=title,
        director=data.get('director'),
        genre=data.get('genre'),
        platform=data.get('platform'),
        status=data.get('status', 'wishlist'),
        episodes_total=int(data.get('episodes_total') or 0),
        episodes_watched=int(data.get('episodes_watched') or 0),
        rating=float(data.get('rating')) if data.get('rating') else None,
        review=data.get('review')
    )
    db.session.add(m)
    db.session.commit()
    return jsonify(m.to_dict()), 201

@app.route('/api/movies/<int:movie_id>', methods=['PUT'])
def update_movie(movie_id):
    m = Movie.query.get_or_404(movie_id)
    data = request.json or {}
    # update allowed fields
    for field in ['title','director','genre','platform','status','episodes_total','episodes_watched','rating','review']:
        if field in data:
            setattr(m, field, data.get(field))
    db.session.commit()
    return jsonify(m.to_dict()), 200

@app.route('/api/movies/<int:movie_id>', methods=['DELETE'])
def delete_movie(movie_id):
    m = Movie.query.get_or_404(movie_id)
    db.session.delete(m)
    db.session.commit()
    return jsonify({'message': 'Deleted'}), 200

@app.route('/api/movies/<int:movie_id>/rate', methods=['POST'])
def rate_movie(movie_id):
    m = Movie.query.get_or_404(movie_id)
    data = request.json or {}
    if 'rating' in data:
        try:
            m.rating = float(data.get('rating'))
        except:
            return jsonify({'error':'rating must be a number'}), 400
    if 'review' in data:
        m.review = data.get('review')
    db.session.commit()
    return jsonify(m.to_dict()), 200

# Simple recommendation endpoint (small AI-ish feature)
@app.route('/api/recommendations', methods=['GET'])
def recommendations():
    movie_id = request.args.get('movie_id', type=int)
    limit = request.args.get('limit', default=5, type=int)
    if movie_id:
        base = Movie.query.get(movie_id)
        if not base:
            return jsonify([]), 200
        # recommend by same genre (except current)
        recs = Movie.query.filter(Movie.genre == base.genre, Movie.id != base.id).order_by(Movie.rating.desc().nullslast()).limit(limit).all()
    else:
        # top-rated
        recs = Movie.query.order_by(Movie.rating.desc().nullslast()).limit(limit).all()
    return jsonify([m.to_dict() for m in recs]), 200

if __name__ == '__main__':
    print("Starting Flask server on http://127.0.0.1:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)

