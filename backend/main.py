from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
import mediapipe as mp
import numpy as np
import cv2
from PIL import Image
from io import BytesIO
import tensorflow as tf
import mysql.connector
import json
# ---------- CONFIG FASTAPI ----------
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------- BASE DE DATOS ----------
def db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="tu_base"
    )

# ---------- MODELO FACENET LIGERO ----------
# Modelo oficial Keras (512D embedding)
facenet = tf.keras.applications.MobileNetV2(
    input_shape=(160, 160, 3),
    include_top=False,
    pooling="avg"
)

# ---------- OBTENER ENCODING FACIAL ----------
def get_face_embedding(face_img):
    face_img = cv2.resize(face_img, (160, 160))
    face_img = face_img.astype("float32") / 255.0
    face_img = np.expand_dims(face_img, axis=0)
    embedding = facenet.predict(face_img)[0]
    return embedding.tolist()  # Para guardar en JSON

# ---------- DETECTOR DE CARAS ----------
mp_face_detection = mp.solutions.face_detection
face_detector = mp_face_detection.FaceDetection(model_selection=1, min_detection_confidence=0.5)

# ---------- ENDPOINT ----------
@app.post("/registrar_rostro/")
async def registrar_rostro(Nombre: str = Form(...), email: str = Form(...), file: UploadFile = File(...)):
    try:
        print(f"📥 Recibido registro para: {email}")

        # Leer bytes
        image_bytes = await file.read()
        image = Image.open(BytesIO(image_bytes)).convert("RGB")
        img_array = np.array(image)

        # Procesar con Mediapipe
        results = face_detector.process(img_array)

        if not results.detections:
            return {"error": "No se detectó ningún rostro"}

        # Tomamos el primer rostro detectado
        detection = results.detections[0]
        box = detection.location_data.relative_bounding_box

        h, w, _ = img_array.shape
        x1 = int(box.xmin * w)
        y1 = int(box.ymin * h)
        x2 = int((box.xmin + box.width) * w)
        y2 = int((box.ymin + box.height) * h)

        # Recortar rostro
        face = img_array[y1:y2, x1:x2]

        if face.size == 0:
            return {"error": "Error al recortar el rostro"}

        # Obtener encoding 512D
        encoding = get_face_embedding(face)

        encoding_json = json.dumps(encoding)

        # Guardar en la BD
        conn = db_connection()
        cursor = conn.cursor()

        sql = """
        INSERT INTO users (Nombre, email, face_encoding)
        VALUES (%s, %s, %s)
        """
        cursor.execute(sql, (Nombre, email, encoding_json))
        conn.commit()

        cursor.close()
        conn.close()

        return {"status": "success", "message": "Rostro registrado correctamente"}

    except Exception as e:
        return {"error": f"ERROR GENERAL: {str(e)}"}
