import os
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '1'
from transformers import AutoImageProcessor, AutoModelForImageClassification
from PIL import Image
import requests
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, File, UploadFile, Body
from fastapi.responses import JSONResponse
import google.generativeai as genai
import io
import base64
import numpy as np
from dotenv import load_dotenv
import traceback  # ADDED: Only this import

# Initialize Hugging Face model components
processor = AutoImageProcessor.from_pretrained("NeuronZero/EyeDiseaseClassifier")
model = AutoModelForImageClassification.from_pretrained("NeuronZero/EyeDiseaseClassifier")

from pathlib import Path
load_dotenv(Path(__file__).parent / '.env.local')

if not os.getenv('GENAI_API'):
    # Replace 'your_new_api_key_here' with your actual new key
    os.environ['GENAI_API'] = 'AIzaSyCndQHEuhJgGKElklvWJA02UPAHa30aA-Q'

# Initialize the Google Generative AI client
genai.configure(api_key=os.getenv("GENAI_API"))

# Create FastAPI app
app = FastAPI()

# Set allowed origins for CORS - FIXED: Added localhost alternatives
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    """
    Original endpoint that uses a predefined image URL
    """
    try:
        # For demonstration, fetch an image from a URL.
        image_url = (
        "https://datasets-server.huggingface.co/cached-assets/mujammil131/eyeDiseasDdetectionModel/--/f2a739fbb572704fe5f8ceaad29a0834b62f982d/--/default/train/9/image/image.jpg"
        )
        # Download image using requests
        response = requests.get(image_url, stream=True)
        image = Image.open(io.BytesIO(response.content))

        # Process the image and run the model
        inputs = processor(images=image, return_tensors="pt")
        outputs = model(**inputs)
        logits = outputs.logits
        predicted_class_idx = logits.argmax(-1).item()
        predicted_class = model.config.id2label[predicted_class_idx]
        print("Predicted class:", predicted_class)

        # Generate response via Google Generative AI - FIXED: Updated API usage
        model_gen = genai.GenerativeModel('gemini-2.0-flash-thinking-exp')
        content_response = model_gen.generate_content(
            f"Tell me about {predicted_class}, its causes, symptoms and treatment."
        )
        generated_response = content_response.text
        print(generated_response)

        return {"prediction": predicted_class, "description": generated_response}
    except Exception as e:
        print(f"Error: {e}")
        traceback.print_exc()  # ADDED: Only this line
        return {"error": str(e)}

@app.post("/analyze-webcam")
async def analyze_webcam_image(data: dict = Body(...)):
    """
    Endpoint to analyze images captured from webcam
    
    Expects a base64-encoded image in the request body
    """
    try:
        # Get base64 encoded image from request
        base64_image = data.get("image")
        if not base64_image:
            return JSONResponse(status_code=400, content={"error": "No image data provided"})
        
        # Remove data URL prefix if present (e.g., "data:image/jpeg;base64,")
        if "base64," in base64_image:
            base64_image = base64_image.split("base64,")[1]
        
        # Decode base64 image
        image_bytes = base64.b64decode(base64_image)
        image = Image.open(io.BytesIO(image_bytes))
        
        # ADDED: Only these 2 lines to fix image format issues
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Process the image and run the model
        inputs = processor(images=image, return_tensors="pt")
        outputs = model(**inputs)
        logits = outputs.logits
        predicted_class_idx = logits.argmax(-1).item()
        predicted_class = model.config.id2label[predicted_class_idx]
        
        # Get prediction confidences
        probabilities = outputs.logits.softmax(dim=-1)[0].tolist()
        confidence = round(probabilities[predicted_class_idx] * 100, 2)
        
        print(f"Predicted class: {predicted_class} with {confidence}% confidence")
        
        # Generate response via Google Generative AI - FIXED: Updated API usage
        model_gen = genai.GenerativeModel('gemini-2.0-flash-thinking-exp')
        content_response = model_gen.generate_content(
            f"Tell me about {predicted_class} in the eye, its causes, symptoms and treatment. Keep it concise."
        )
        generated_response = content_response.text
        
        return {
            "prediction": predicted_class,
            "confidence": confidence,
            "description": generated_response
        }
    except Exception as e:
        print(f"Error analyzing webcam image: {e}")
        traceback.print_exc()  # ADDED: Only this line
        return JSONResponse(status_code=500, content={"error": str(e)})

@app.post("/upload-image")
async def upload_image(file: UploadFile = File(...)):
    """
    Endpoint to analyze uploaded images
    """
    try:
        # Read the uploaded file
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        
        # ADDED: Only these 2 lines to fix image format issues
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Process the image and run the model
        inputs = processor(images=image, return_tensors="pt")
        outputs = model(**inputs)
        logits = outputs.logits
        predicted_class_idx = logits.argmax(-1).item()
        predicted_class = model.config.id2label[predicted_class_idx]
        
        # Get prediction confidences
        probabilities = outputs.logits.softmax(dim=-1)[0].tolist()
        confidence = round(probabilities[predicted_class_idx] * 100, 2)
        
        print(f"Predicted class: {predicted_class} with {confidence}% confidence")
        
        # Generate response via Google Generative AI - FIXED: Updated API usage
        model_gen = genai.GenerativeModel('gemini-2.0-flash-thinking-exp')
        content_response = model_gen.generate_content(
            f"Tell me about {predicted_class} in the eye, its causes, symptoms and treatment. Keep it concise."
        )
        generated_response = content_response.text
        
        return {
            "prediction": predicted_class,
            "confidence": confidence,
            "description": generated_response
        }
    except Exception as e:
        print(f"Error analyzing uploaded image: {e}")
        traceback.print_exc()  # ADDED: Only this line
        return JSONResponse(status_code=500, content={"error": str(e)})