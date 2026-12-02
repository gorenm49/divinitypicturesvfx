import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.main import app
from backend.database import Base, get_db
from backend.seed import seed_defaults

# Isolated in-memory SQLite database for tests (never touches live backend/divinity.db)
TEST_DATABASE_URL = "sqlite:///:memory:"
test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

@pytest.fixture(scope="session")
def client():
    Base.metadata.create_all(bind=test_engine)
    db = TestingSessionLocal()
    try:
        seed_defaults(db, force=True)
    finally:
        db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()

def test_root(client):
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert "Divinity Pictures" in data["app"]

def test_health(client):
    response = client.get("/api/system/health")
    assert response.status_code == 200
    assert response.json()["success"] is True

# ==================== AUTH TESTS ====================
def test_admin_login(client):
    response = client.post(
        "/api/auth/login",
        json={"email": "admin@divinitypictures.com", "password": "admin"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "admin@divinitypictures.com"

def test_signup_new_user(client):
    import time
    email = f"test.artist.{int(time.time() * 1000)}@divinitypictures.com"
    response = client.post(
        "/api/auth/signup",
        json={
            "name": "Test Artist",
            "email": email,
            "password": "securepassword123",
            "role": "Lead Compositor"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["name"] == "Test Artist"
    assert data["user"]["role"] == "Lead Compositor"

def test_oauth2_flow(client):
    response = client.post(
        "/api/auth/oauth2",
        json={
            "provider": "google",
            "email": "verified.director@gmail.com",
            "name": "VFX Director"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["auth_provider"] == "google"

# ==================== SERVICES CRUD ====================
def test_services_crud(client):
    # 1. List
    res = client.get("/api/services")
    assert res.status_code == 200
    services = res.json()
    assert len(services) >= 3

    # 2. Create
    new_res = client.post(
        "/api/services",
        json={
            "title": "Virtual Production & LED Walls",
            "desc": "Real-time in-camera visual effects powered by Unreal Engine.",
            "icon": "videocam"
        }
    )
    assert new_res.status_code == 201
    created = new_res.json()
    service_id = created["id"]
    assert created["title"] == "Virtual Production & LED Walls"

    # 3. Update
    upd_res = client.put(
        f"/api/services/{service_id}",
        json={"title": "Virtual Production Stage (Updated)"}
    )
    assert upd_res.status_code == 200
    assert upd_res.json()["title"] == "Virtual Production Stage (Updated)"

    # 4. Delete
    del_res = client.delete(f"/api/services/{service_id}")
    assert del_res.status_code == 200
    assert del_res.json()["success"] is True

# ==================== PROJECTS CRUD ====================
def test_projects_crud(client):
    # 1. List
    res = client.get("/api/projects")
    assert res.status_code == 200
    projects = res.json()
    assert len(projects) >= 10

    # 2. Create
    new_res = client.post(
        "/api/projects",
        json={
            "name": "Kalki 2898 AD Part 2",
            "year": "2027",
            "type": "Movie",
            "tag": "Sci-Fi Mythological Epic",
            "image": "https://example.com/kalki.jpg"
        }
    )
    assert new_res.status_code == 201
    created = new_res.json()
    proj_id = created["id"]
    assert created["name"] == "Kalki 2898 AD Part 2"

    # 3. Update
    upd_res = client.put(
        f"/api/projects/{proj_id}",
        json={"year": "2028"}
    )
    assert upd_res.status_code == 200
    assert upd_res.json()["year"] == "2028"

    # 4. Delete
    del_res = client.delete(f"/api/projects/{proj_id}")
    assert del_res.status_code == 200
    assert del_res.json()["success"] is True

# ==================== RECOMMENDATIONS CRUD ====================
def test_recommendations_crud(client):
    # 1. List
    res = client.get("/api/recommendations")
    assert res.status_code == 200
    recs = res.json()
    assert len(recs) >= 2

    # 2. Create
    new_res = client.post(
        "/api/recommendations",
        json={
            "name": "Dune: Part Three",
            "year": "2027",
            "type": "Movie",
            "tag": "Sci-Fi Masterpiece",
            "image": "https://example.com/dune.jpg"
        }
    )
    assert new_res.status_code == 201
    created = new_res.json()
    rec_id = created["id"]

    # 3. Delete
    del_res = client.delete(f"/api/recommendations/{rec_id}")
    assert del_res.status_code == 200

# ==================== SHOWREELS CRUD ====================
def test_showreels_crud(client):
    # 1. List
    res = client.get("/api/showreels")
    assert res.status_code == 200
    reels = res.json()
    assert len(reels) >= 3

    # 2. Create with YouTube parsing
    new_res = client.post(
        "/api/showreels",
        json={
            "title": "2025 Creature & Simulation Reel",
            "duration": "01:15",
            "badge": "VFX Breakdown",
            "youtube_url": "https://youtu.be/dQw4w9WgXcQ?si=test"
        }
    )
    assert new_res.status_code == 201
    created = new_res.json()
    assert created["video_id"] == "dQw4w9WgXcQ"
    assert "https://www.youtube.com/embed/dQw4w9WgXcQ" in created["embed_url"]

    # 3. Delete
    del_res = client.delete(f"/api/showreels/{created['id']}")
    assert del_res.status_code == 200

# ==================== CONTACT INQUIRY ====================
def test_contact_inquiry(client):
    res = client.post(
        "/api/contact",
        json={
            "name": "Christopher Nolan",
            "email": "cnolan@syncopy.com",
            "company": "Syncopy Films",
            "service": "Full VFX Pipeline",
            "message": "We have an upcoming IMAX feature film requiring complex practical and CGI compositing."
        }
    )
    assert res.status_code == 201
    data = res.json()
    assert data["name"] == "Christopher Nolan"
    assert data["status"] == "new"

    # List inquiries
    list_res = client.get("/api/contact")
    assert list_res.status_code == 200
    inquiries = list_res.json()
    assert len(inquiries) >= 1

# ==================== RESET SYSTEM ====================
def test_reset_system(client):
    # Verify reset works on isolated test DB
    db = TestingSessionLocal()
    try:
        seed_defaults(db, force=True)
        from backend.models import Service
        assert db.query(Service).count() == 4
    finally:
        db.close()

# ==================== HERO VIDEO CRUD ====================
def test_hero_video_crud(client):
    # 1. Add hero video clip
    res = client.post(
        "/api/hero-video",
        json={
            "title": "2026 Studio Hero Clip",
            "video_url": "/uploads/hero-clip.mp4",
            "is_active": True
        }
    )
    assert res.status_code == 201
    created = res.json()
    vid_id = created["id"]
    assert created["title"] == "2026 Studio Hero Clip"
    assert created["is_active"] is True

    # 2. List hero videos
    list_res = client.get("/api/hero-video")
    assert list_res.status_code == 200
    assert any(v["id"] == vid_id for v in list_res.json())

    # 3. Delete hero video
    del_res = client.delete(f"/api/hero-video/{vid_id}")
    assert del_res.status_code == 200
    assert del_res.json()["success"] is True

