@echo off
title Divinity Pictures VFX - FastAPI Backend
echo Starting Divinity Pictures FastAPI backend on http://127.0.0.1:8000 ...
"C:\Users\Admin\AppData\Local\Programs\Python\Python313\python.exe" -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
pause
