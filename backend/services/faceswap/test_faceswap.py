import cv2
import insightface
from insightface.app import FaceAnalysis

app = FaceAnalysis()
app.prepare(ctx_id=0)

# Cargar imagen de prueba
img = cv2.imread("foto1.jpg")

# Detectar rostros
faces = app.get(img)
print(f"Se detectaron {len(faces)} rostro(s).")

# Dibujar rectángulos
for face in faces:
    box = face.bbox.astype(int)
    cv2.rectangle(img, (box[0], box[1]), (box[2], box[3]), (0, 255, 0), 2)

# Mostrar imagen
cv2.imshow("Rostros detectados", img)
cv2.waitKey(0)
cv2.destroyAllWindows()
