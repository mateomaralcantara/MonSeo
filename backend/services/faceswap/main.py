from fastapi import FastAPI, File, UploadFile
from fastapi.responses import FileResponse
from faceswap_logic import swap_faces
import tempfile

app = FastAPI()

@app.post("/faceswap")
async def faceswap(source: UploadFile = File(...), target: UploadFile = File(...)):
    with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as s, \
         tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as t:
        s.write(await source.read())
        t.write(await target.read())
        output_path = swap_faces(s.name, t.name)
    return FileResponse(output_path, media_type="image/jpeg")
