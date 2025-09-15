# Xrayor

An AI-driven web application for early eye disease detection.

![Landing page](/public/images/landing%20page.png)
---

featuring real-time capture and image upload. Built with Next.js, React, and FastAPI, it delivers instant analysis with confidence scores for telemedicine and medical education

## Table of Contents

- [Xrayor](#xrayor)
  - [Table of Contents](#table-of-contents)
  - [Project Overview](#project-overview)
  - [Tech Stack](#tech-stack)
  - [Features](#features)
  - [Methodology](#methodology)
    - [image analysis](#image-analysis)
    - [Environmental Factors & integration](#environmental-factors-and-integration)
    - [Model loading & prediction](#model-loading-and-prediction)
    - [Frontend Integration](#frontend-integration)
    - [User Interaction](#user-interaction)
    - [Nearby Hospitals](#nearby-hospitals)
    - [Disease Prevention](#disease-prevention)


- [Running In Local System](#running-in-local-system)
  - [Installation Steps](#steps)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)

- [Note](#note)


## Project Overview
Xrayor is an AI-driven diagnostic tool designed to:
- An AI-powered system for rapid detection of 8 different eye diseases from X-ray images.

- Features a simple interface for uploading or capturing images via webcam.

- Delivers instant classification and a confidence score for each diagnosis.

- Integrates the Gemini API to provide users with preventative health recommendations.

## Tech Stack

### Backend
* **Python**: The core programming language.
* **FastAPI**: A high-performance web framework for building APIs.
* **Uvicorn**: The ASGI server used to run the FastAPI application.

### Frontend
* **Next.js**: A React framework for building user interfaces.
* **React**: A JavaScript library for building user interfaces.

### AI & Key Libraries
* **PyTorch**: The deep learning framework used for the model.
* **Transformers**: For loading the pre-trained image classification model.
* **LangChain**: To orchestrate interactions with the Gemini Pro Vision model.
* **Google Generative AI**: The official library for the Gemini API.
* **Pillow & NumPy**: For image manipulation and numerical operations.

## Features

* **Comprehensive Disease Detection**: Classifies eye X-rays into *8 distinct categories*: Normal, Diabetic Retinopathy, AMD, Cataract, Glaucoma, Myopia, Hypertension, and Other.
* **Dual Input Mode**: Features a simple interface to either **upload an existing X-ray** or **capture a new one** in real-time using a webcam.
* **Instant Diagnosis**: Delivers an immediate classification result along with a **confidence score** for each analysis.
* **AI-Powered Recommendations**: Integrates with the **Google Gemini API** to provide users with actionable preventative measures and health advice based on the diagnosis.

## Methodology

![Workflow](./public/images/Xrayor_Workflow.png)

## Image Analysis
- Real-time Image Analysis
  - **Image Preprocessing:** Before analysis, the system automatically standardizes the input image by resizing, normalizing pixel values, and converting it into a PyTorch tensor.
  - **Model Inference**: The prepared tensor is fed into the fine-tuned Vision Transformer (ViT) model, which performs deep feature extraction to analyze the image's characteristics.

  - **Classification & Scoring:** The model outputs a probability score for each of the 8 disease categories, selecting the one with the highest confidence as the final diagnosis.

  - **Result Generation:** The final prediction, along with its confidence score, is packaged and sent back to the user interface for immediate display.

## Environmental Factors Integration
-   **Data Input:** Accepts optional user data like location and lifestyle factors (e.g., screen time).
-   **External API Integration:** Fetches real-time, location-based data (UV Index, AQI) from weather and air quality APIs.
-   **Risk Profile Augmentation:** Enhances the diagnostic report with a contextual risk factor analysis.
-   **Personalized Recommendations:** Leverages all data to generate highly personalized health advice using the Gemini API.

## Model Loading & Prediction

-   **Efficient Loading:** The fine-tuned ViT model is loaded into memory once upon server startup to ensure low-latency predictions.
-   **Prediction Endpoint:** A dedicated FastAPI endpoint receives the user's image for real-time analysis.
-   **Live Inference:** The incoming image is preprocessed and passed to the loaded model, which returns an immediate classification and confidence score.

## Frontend & User Experience
-   **API Communication:** The Next.js frontend makes asynchronous API calls to the FastAPI backend, sending the image and receiving the final analysis report.
-   **State Management:** Utilizes React hooks (`useState`, `useEffect`) to manage application states like loading indicators, image previews, and final results.
-   **Dynamic Rendering:** The results, including the diagnosis, confidence score, and Gemini-powered advice, are dynamically rendered on the user's screen.

## User Interaction
-   **Seamless Input:** Provides a simple interface for users to either drag-and-drop an image file or capture one directly via their webcam.
 -   **Process Feedback:** Displays clear loading animations and status updates while the AI is performing the analysis.
-   **Clear Results:** Presents the final diagnostic report in an easy-to-understand format, separating the disease classification from the preventative advice.


## Nearby Hospitals
-   **Geolocation:** Uses the browser's Geolocation API to get the user's current location with their permission.
-   **Mapping API:** Queries a third-party mapping service (like Google Maps) to find nearby ophthalmologists and hospitals.
-   **Instant Access:** Displays a list of nearby medical facilities, providing users with immediate options for professional consultation.

## Disease Prevention
-   **AI-Powered Content:** Leverages the Google Gemini API to generate all preventative information.
-   **Context-Specific Advice:** The advice is tailored specifically to the disease detected by the ViT model, ensuring relevance.
-   **Actionable Guidance:** Provides users with practical and actionable tips related to lifestyle, diet, and when to seek professional medical care.



## Running In Local System

Get your API keys from:
- Gemini AI API Key: [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)

- openStreetMap API Key: [https://www.openstreetmap.org/](https://www.openstreetmap.org/)
)

#### Prequesites

- [Node.js (version 18 or higher)](https://nodejs.org/en/download)
- [Python (version 3.10 or higher)](https://www.python.org/downloads/)
- [Git (version 2.25 or higher)](https://git-scm.com/downloads)


### Installation Steps
1.  **Clone the Repository:** Download the source code by running `git clone <repository-url>`.

2. Navigate to the project directory

3. Create .env.local file and add your credentials:

    <details>
    <summary><code>.env.local</code></summary>
    
    ```bash
    GENAI_API=
    ```
    </details>

 4.  **Install Backend Dependencies:** 
 - In root folder open terminal and run:
   ```bash
   npm install
   ```
 - Navigate to the `/backend` directory and run:   
 ```bash
   pip install -r requirements.txt
   ```

5. Start the development server:
   
 - In Models folder open terminal and run:
   ```bash
   uvicorn prediction_server:app --reload --host 0.0.0.0
   ```
 - In root folder open terminal and run:
   ```bash
   npm run dev
   ```

5. 5. Open [http://localhost:3000](http://localhost:3000) to see the application.

## Note

1.  **Prototype Status:** This application is a proof-of-concept and should not be used for actual medical diagnosis.
2.  **Development Stage:** The project is under active development, and some features may contain bugs or instability.
3.  **For Educational Use:** The data and AI-generated advice are intended for educational and research purposes only.
4.  **Professional Consultation:** Always consult a qualified medical professional for any health concerns or diagnosis.