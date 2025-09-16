import cv2
from insightface.app import FaceAnalysis

app = FaceAnalysis(name="buffalo_l")
app.prepare(ctx_id=0)

def swap_faces(src_path, dst_path):
    img1 = cv2.imread(src_path)
    img2 = cv2.imread(dst_path)

    faces1 = app.get(img1)
    faces2 = app.get(img2)

    if not faces1 or not faces2:
        raise Exception("No se detectaron rostros")

    bbox = faces2[0].bbox.astype(int)
    x1, y1, x2, y2 = bbox
    face_crop = cv2.resize(img1, (x2 - x1, y2 - y1))
    img2[y1:y2, x1:x2] = face_crop

    output = "output.jpg"
    cv2.imwrite(output, img2)
    return output
