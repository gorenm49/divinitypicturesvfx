from sqlalchemy.orm import Session
from .models import User, Service, Project, Recommendation, Showreel, HeroVideo
from .auth import get_password_hash

DEFAULT_SERVICES = [
    {
        "id": "srv-1",
        "icon": "auto_awesome",
        "title": "CGI & 3D Animation",
        "desc": "Photorealistic CG environments, creatures, and effects built with cutting-edge tools and unmatched artistry.",
        "sort_order": 1,
    },
    {
        "id": "srv-2",
        "icon": "layers",
        "title": "Compositing",
        "desc": "Seamless integration of live-action and digital elements using industry-leading compositing pipelines.",
        "sort_order": 2,
    },
    {
        "id": "srv-3",
        "icon": "movie_filter",
        "title": "Matte Painting",
        "desc": "Stunning digital environments that transport audiences to worlds beyond imagination.",
        "sort_order": 3,
    },
    {
        "id": "srv-4",
        "icon": "auto_fix_high",
        "title": "AI service",
        "desc": "Blending creativity with cutting-edge AI technology. Accelerating workflows and transforming VFX production. Turning ambitious ideas into cinematic realities.",
        "sort_order": 4,
    },
]

DEFAULT_PROJECTS = [
    {
        "id": "starbright-project",
        "name": "Starbright",
        "year": "2026",
        "type": "Movie",
        "tag": "Visual Effects",
        "image": "/src/assets/starbright-1796044006187.png",
        "sort_order": 1,
    },
    {
        "id": "baramulla-project",
        "name": "Baramulla",
        "year": "2025",
        "type": "Movie",
        "tag": "Visual Effects",
        "image": "/src/assets/baramulla-1796044241639.jpg",
        "sort_order": 2,
    },
    {
        "id": "the-vvaan",
        "name": "The Vvaan",
        "year": "2026",
        "type": "Movie",
        "tag": "Supernatural Thriller",
        "image": "vvaan",
        "sort_order": 3,
    },
    {
        "id": "raja-shivaji",
        "name": "Raja Shivaji",
        "year": "2026",
        "type": "Movie",
        "tag": "Historical Epic",
        "image": "raja-shivaji",
        "sort_order": 4,
    },
    {
        "id": "tumbadchi-manjula",
        "name": "Tumbadchi Manjula",
        "year": "2026",
        "type": "Movie",
        "tag": "Folklore / Drama",
        "image": "tumbadchi-manjula",
        "sort_order": 5,
    },
    {
        "id": "paach-futacha-bachchan",
        "name": "Paach Futacha Bachchan",
        "year": "2026",
        "type": "Movie",
        "tag": "Comedy / Drama",
        "image": "paach-futacha-bachan",
        "sort_order": 6,
    },
    {
        "id": "undekhi-s4",
        "name": "Undekhi (Season 4)",
        "year": "2026",
        "type": "Web Series",
        "tag": "Crime Thriller",
        "image": "undekhi",
        "sort_order": 7,
    },
    {
        "id": "dhurandhar",
        "name": "Dhurandhar",
        "year": "2025",
        "type": "Movie",
        "tag": "Action / Spy Thriller",
        "image": "dhurandhar",
        "sort_order": 8,
    },
    {
        "id": "tron-ares",
        "name": "TRON: Ares",
        "year": "2025",
        "type": "Movie",
        "tag": "Sci-Fi / Action",
        "image": "tron-ares",
        "sort_order": 9,
    },
    {
        "id": "bad-cop",
        "name": "Bad Cop",
        "year": "2024",
        "type": "Web Series",
        "tag": "Action / Crime",
        "image": "bad-cop",
        "sort_order": 10,
    },
    {
        "id": "the-trial",
        "name": "The Trial",
        "year": "2023",
        "type": "Web Series",
        "tag": "Legal Drama",
        "image": "the-trial",
        "sort_order": 11,
    },
    {
        "id": "plane",
        "name": "Plane",
        "year": "2023",
        "type": "Movie",
        "tag": "Action / Survival Thriller",
        "image": "plane",
        "sort_order": 12,
    },
    {
        "id": "an-action-hero",
        "name": "An Action Hero",
        "year": "2022",
        "type": "Movie",
        "tag": "Action / Dark Comedy",
        "image": "an-action-hero",
        "sort_order": 13,
    },
    {
        "id": "har-har-mahadev",
        "name": "Har Har Mahadev",
        "year": "2022",
        "type": "Movie",
        "tag": "Historical Action",
        "image": "har-har-mahadev",
        "sort_order": 14,
    },
]

DEFAULT_RECOMMENDATIONS = [
    {
        "id": "starbright",
        "name": "Starbright",
        "year": "2026",
        "type": "Movie",
        "tag": "Fantasy / Adventure",
        "image": "starbright",
        "modal_heading": "Recognised at FICCI Frames 2026 for Best International VFX in Film",
        "modal_body": "Divinity Pictures VFX is proud to have been recognised at the prestigious FICCI Frames Awards 2026 for its outstanding visual effects work on Starbright, receiving the award for Best International VFX in Film.\nStarbright was an opportunity for our team to bring together creative vision, technical expertise, and meticulous execution to deliver high-quality visual effects for an international film. From conceptualisation to final execution, our artists and technicians worked with dedication and precision to bring the creative vision to life.\nWe extend our heartfelt gratitude to the filmmakers and everyone associated with Starbright for trusting us with this project. Most importantly, this achievement belongs to every artist, supervisor, producer, and team member who contributed to making it possible.",
        "modal_footer": "A proud moment for Divinity Pictures VFX and another milestone in our journey of creating exceptional visual effects for global cinema.",
        "sort_order": 1,
    },
    {
        "id": "baramulla",
        "name": "Baramulla",
        "year": "2025",
        "type": "Movie",
        "tag": "Supernatural Thriller",
        "image": "baramulla",
        "modal_heading": "Nominated at the Filmfare OTT Awards 2026 – Best VFX",
        "modal_body": "Divinity Pictures VFX is proud to have contributed to the visual effects of Baramulla, a compelling cinematic experience that blends mystery, atmosphere, and supernatural storytelling. Our team played an integral role in bringing the film's distinctive visual world to life through detailed and immersive visual effects.\nFrom atmospheric shadows and smoke simulations to the creation of intricate tulip environments and mysterious portals, every visual element was carefully crafted to complement the narrative and enhance the film's cinematic experience.\nThis nomination is a proud milestone for Divinity Pictures VFX and a testament to the creativity, technical expertise, and dedication of our artists and production team.\nWe extend our sincere gratitude to the filmmakers and the entire production team for their trust and collaboration. Above all, this recognition belongs to every member of our team whose hard work helped shape the visual identity of Baramulla.",
        "modal_footer": "Another proud moment for Divinity Pictures VFX as we continue to push creative and technical boundaries in visual storytelling.",
        "sort_order": 2,
    },
]

DEFAULT_SHOWREELS = [
    {
        "id": "bad-cop",
        "title": "Bad Cop — VFX Breakdown",
        "duration": "00:36",
        "badge": "VFX Breakdown",
        "badge_type": "accent",
        "video_id": "GV-lTzx9SyU",
        "youtube_url": "https://youtu.be/GV-lTzx9SyU?si=qSjChjwvw8LmirF-",
        "embed_url": "https://www.youtube.com/embed/GV-lTzx9SyU?autoplay=1&rel=0",
        "image": "bad-cop-reel",
        "sort_order": 1,
    },
    {
        "id": "showreel-2023",
        "title": "Divinity Pictures — 2023 VFX Showreel",
        "duration": "01:45",
        "badge": "Featured Reel",
        "badge_type": "accent",
        "video_id": "gNRUq9ZJ2qE",
        "youtube_url": "https://youtu.be/gNRUq9ZJ2qE?si=T0MsiJzcF50jJgl5",
        "embed_url": "https://www.youtube.com/embed/gNRUq9ZJ2qE?autoplay=1&rel=0",
        "image": "showreel-2023",
        "sort_order": 2,
    },
    {
        "id": "showreel-2022",
        "title": "Divinity Pictures — 2022 VFX Showreel",
        "duration": "02:11",
        "badge": "VFX Showreel",
        "badge_type": "surface",
        "video_id": "K7k-8SHRRvg",
        "youtube_url": "https://youtu.be/K7k-8SHRRvg?si=8kD0GRc9A1zT0AU1",
        "embed_url": "https://www.youtube.com/embed/K7k-8SHRRvg?autoplay=1&rel=0",
        "image": "showreel-2022",
        "sort_order": 3,
    },
]

DEFAULT_HERO_VIDEOS = [
    {
        "id": "hero-default-bg",
        "title": "Divinity Pictures Hero Showreel",
        "video_url": "/src/assets/backgroundscreen-1796142343824.mp4",
        "is_active": 1,
    }
]

def seed_defaults(db: Session, force: bool = False):
    """Seed initial studio data if database is empty or force=True."""
    if force:
        db.query(Service).delete()
        db.query(Project).delete()
        db.query(Recommendation).delete()
        db.query(Showreel).delete()
        db.commit()

    # 1. Admin User
    admin_user = db.query(User).filter(User.email == "admin@divinitypictures.com").first()
    if not admin_user:
        admin_user = User(
            id="usr-admin-1",
            name="Divinity Studio Admin",
            email="admin@divinitypictures.com",
            hashed_password=get_password_hash("admin"),
            role="Super Admin",
            avatar="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
            auth_provider="local"
        )
        db.add(admin_user)

    # 2. Services
    if db.query(Service).count() == 0:
        for s in DEFAULT_SERVICES:
            db.add(Service(**s))

    # 3. Projects
    if db.query(Project).count() == 0:
        for p in DEFAULT_PROJECTS:
            db.add(Project(**p))

    # 4. Recommendations
    if db.query(Recommendation).count() == 0:
        for r in DEFAULT_RECOMMENDATIONS:
            db.add(Recommendation(**r))

    # 5. Showreels
    if db.query(Showreel).count() == 0:
        for sr in DEFAULT_SHOWREELS:
            db.add(Showreel(**sr))

    # 6. Hero Videos
    if db.query(HeroVideo).count() == 0:
        for hv in DEFAULT_HERO_VIDEOS:
            db.add(HeroVideo(**hv))

    db.commit()
