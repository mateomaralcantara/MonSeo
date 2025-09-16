import cv2
from insightface.app import FaceAnalysis

# Inicializa la app de InsightFace
app = FaceAnalysis(name="buffalo_l")
app.prepare(ctx_id=0)  # usa la CPU, si tienes GPU puedes poner 0

# Carga una imagen
img = cv2.imread("target.jpg")  # usa una imagen que tengas en la carpeta

if img is None:
    print("❌ No se pudo cargar la imagen 'target.jpg'. Verifica que esté en la carpeta.")
    exit()

# Detecta caras
faces = app.get(img)

print(f"✅ Se detectaron {len(faces)} cara(s) en la imagen.")

# Dibuja las cajas
for face in faces:
    box = face.bbox.astype(int)
    cv2.rectangle(img, (box[0], box[1]), (box[2], box[3]), (0, 255, 0), 2)

# Muestra el resultado
cv2.imshow("Resultado", img)
cv2.waitKey(0)
cv2.destroyAllWindows()
