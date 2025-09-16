import cv2
import insightface
from insightface.app import FaceAnalysis
from insightface.utils import face_align

# Inicializar el modelo
app = FaceAnalysis(name="buffalo_l", providers=['CPUExecutionProvider'])
app.prepare(ctx_id=0)

# Leer imágenes
img_origen = cv2.imread("source.jpg")
img_destino = cv2.imread("target.jpg")

# Verifica que las imágenes se hayan cargado
if img_origen is None or img_destino is None:
    print("❌ Error cargando imágenes. Verifica los nombres.")
    exit()

# Detectar rostros
faces_origen = app.get(img_origen)
faces_destino = app.get(img_destino)

if len(faces_origen) == 0 or len(faces_destino) == 0:
    print("❌ No se detectaron rostros en una de las imágenes.")
    exit()

# Seleccionar primer rostro
face_origen = faces_origen[0]
face_destino = faces_destino[0]

# Alinear rostros
aligned_origen = face_align.norm_crop(img_origen, face_origen.kps)

# Redimensionar rostro alineado para que encaje en la caja del rostro destino
w = int(face_destino.bbox[2] - face_destino.bbox[0])
h = int(face_destino.bbox[3] - face_destino.bbox[1])
resized_origen = cv2.resize(aligned_origen, (w, h))

# Insertar rostro en la imagen destino
x1 = int(face_destino.bbox[0])
y1 = int(face_destino.bbox[1])
x2 = x1 + w
y2 = y1 + h

img_destino[y1:y2, x1:x2] = resized_origen

# Guardar imagen final
cv2.imwrite("resultado.jpg", img_destino)
print("✅ Rostro reemplazado. Imagen guardada como resultado.jpg")
