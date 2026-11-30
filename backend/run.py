import uvicorn

if __name__ == "__main__":
    print("==================================================")
    print("Starting Divinity Pictures VFX FastAPI Backend...")
    print("Swagger UI Docs: http://127.0.0.1:8000/docs")
    print("ReDoc UI Docs:   http://127.0.0.1:8000/redoc")
    print("Health Status:   http://127.0.0.1:8000/api/system/health")
    print("==================================================")
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)
